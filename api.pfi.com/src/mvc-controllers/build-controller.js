import BuildModel from '#mvc-models/build-model.js';
import BuildView from '#mvc-views/build-view.js';

import {
    ResponseManager,
    ErrorTypes,
    Validator,
    parseBody,
    parseMultipart,
    FileManager
} from '#tools';

import { PROBLEMS } from '#configurations/problems.js';
import { FOLDERS } from '#configurations/folders.js';

import {
    VALIDATOR_TYPES,
    UPLOAD_LIMIT,
    UPLOAD_ALLOWED_TYPES,
    REDIS_KEYS
} from '#configurations/constants.js';

import Redis from '#services/redis.js';

const BuildController = {

    index: async (req, res) => {

        try {

            const allowedColumns = ['category', 'idBuild']; //idBuild pour avoir du plus vieux ou plus récent
            const allowedOrders = ['asc', 'desc'];
            let sortData = {};

            const query = res.locals.url.query ?? {};

            const category = query.category ?? null;

            if (Object.hasOwn(query, 'sort') && allowedColumns.includes(query.sort)) {

                const value = Object.hasOwn(query, 'order') && allowedOrders.includes(query.order) ? query.order : 'asc';
                sortData[query.sort] = value;

            }

            const keyWithSort = REDIS_KEYS.BUILDS.name + '_' +
                JSON.stringify(category) + '_' +
                Object.entries(sortData).map(([key, val]) => `${key}-${val}`).join("_");

            let builds = undefined;

            const exists = await Redis.exists(keyWithSort);

            if (exists) {

                const jsonString = await Redis.get(keyWithSort);
                builds = JSON.parse(jsonString);

            } else {

                builds = await BuildModel.selectAll(sortData, category);
                await Redis.setEx(keyWithSort, JSON.stringify(builds), REDIS_KEYS.BUILDS.expire);

            }

            ResponseManager.send(req, res, 200, BuildView.collection(builds));

            return true;

        } catch (err) {

            if (err instanceof ErrorTypes.DatabaseError) {

                ResponseManager.problem(req, res, PROBLEMS.SERVICE_UNAVAILABLE,
                    "Service Unavailable"
                );

                return false;

            }

            throw err;

        }

    },

    show: async (req, res) => {

        try {

            const id = res.locals.url.params.id;

            const build = await BuildModel.selectById(id);

            if (build) {

                ResponseManager.send(req, res, 200, BuildView.single(build));
                return true;

            }

            ResponseManager.problem(req, res, PROBLEMS.NOT_FOUND,
                "Resource does not exist."
            );

            return false;

        } catch (err) {

            if (err instanceof ErrorTypes.DatabaseError) {

                ResponseManager.problem(req, res, PROBLEMS.SERVICE_UNAVAILABLE,
                    "Service Unavailable"
                );

                return false;

            }

            throw err;

        }

    },

    create: async (req, res) => {

        /*
        Étape #1
        On récupère les données brutes de la requête
        Un GUID est créé pour chacun des fichiers
        Les fichiers seront déposés sous 'tmp' avec un GUID comme nom de fichier
        Le nom du fichier sera nettoyé avec FileManager.sanitizeFilename
        Les VRAIS types sont validés
        La taille et autres contraintes seront appliquées
        */

        try {

            await parseMultipart(req, res, UPLOAD_LIMIT, UPLOAD_ALLOWED_TYPES, FOLDERS.TMP);

        } catch (err) {

            if (err instanceof ErrorTypes.MimeTypeError) {

                ResponseManager.problem(req, res, PROBLEMS.UNSUPPORTED_MEDIA_TYPE,
                    err.message
                );

                return false;

            }

            if (err instanceof ErrorTypes.FileSizeError) {

                ResponseManager.problem(req, res, PROBLEMS.CONTENT_TOO_LARGE,
                    err.message
                );

                return false;

            }

            throw err;

        }

        /*
        Étape #2
        On valide les données
        Si une erreur de validation, on supprime les fichiers temporaires dans /tmp
        */

        try {

            const build = res.locals.body;


            const err = Validator.validate(build, {

                cpu: { required: true, type: VALIDATOR_TYPES.INTEGER, min: 1, max: 2147483647 },
                ram: { required: true, type: VALIDATOR_TYPES.INTEGER, min: 1, max: 2147483647 },
                gpu: { required: true, type: VALIDATOR_TYPES.INTEGER, min: 1, max: 2147483647 },
                motherboard: { required: true, type: VALIDATOR_TYPES.INTEGER, min: 1, max: 2147483647 },
                category: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },

            });


            if (Object.keys(err).length > 0) {


                ResponseManager.problem(req, res, PROBLEMS.VALIDATION_FAILED,
                    "Fields are missing or values are invalid.",
                    {
                        errors: err
                    }
                );

                return false;

            }

        } catch (err) {

            throw err;

        }


        /*
        Étape #4
        On insère les données dans la BD
        */

        try {

            const data = res.locals.body;

            data.cpu = Number(data.cpu);
            data.ram = Number(data.ram);
            data.gpu = Number(data.gpu);
            data.motherboard = Number(data.motherboard);

            data.idBuild = await BuildModel.insertOne(
                data.cpu,
                data.ram,
                data.gpu,
                data.motherboard,
                data.category
            );

            res.setHeader('Location', res.locals.url.path + '/' + data.idBuild);

            ResponseManager.send(req, res, 201, BuildView.single(data));

            return true;

        } catch (err) {

            if (err instanceof ErrorTypes.DuplicateEntryError) {

                ResponseManager.problem(req, res, PROBLEMS.DUPLICATE,
                    "Duplicate entry."
                );

                return false;

            }

            if (err instanceof ErrorTypes.DatabaseError) {

                ResponseManager.problem(req, res, PROBLEMS.SERVICE_UNAVAILABLE,
                    "Service Unavailable"
                );

                return false;

            }

            throw err;

        }

    },

    destroy: async (req, res) => {

        try {

            const id = res.locals.url.params.id;

            const success = await BuildModel.deleteById(id);

            if (success) {

                res.statusCode = 204;
                res.removeHeader('Content-Type');
                res.end();

                return true;

            }

            ResponseManager.problem(req, res, PROBLEMS.NOT_FOUND,
                "Resource does not exist."
            );

            return false;

        } catch (err) {

            if (err instanceof ErrorTypes.DatabaseError) {

                ResponseManager.problem(req, res, PROBLEMS.SERVICE_UNAVAILABLE,
                    "Service Unavailable"
                );

                return false;

            }

            throw err;

        }

    },

    update: async (req, res) => {

        /*
        Étape #1
        On récupère les données brutes de la requête
        Un GUID est créé pour chacun des fichiers
        Les fichiers seront déposés sous 'tmp' avec un GUID comme nom de fichier
        Le nom du fichier sera nettoyé avec FileManager.sanitizeFilename
        Les VRAIS types sont validés
        La taille et autres contraintes seront appliquées
        */

        try {

            await parseMultipart(req, res, UPLOAD_LIMIT, UPLOAD_ALLOWED_TYPES, FOLDERS.TMP);

        } catch (err) {

            if (err instanceof ErrorTypes.MimeTypeError) {

                ResponseManager.problem(req, res, PROBLEMS.UNSUPPORTED_MEDIA_TYPE,
                    err.message
                );

                return false;

            }

            if (err instanceof ErrorTypes.FileSizeError) {

                ResponseManager.problem(req, res, PROBLEMS.CONTENT_TOO_LARGE,
                    err.message
                );

                return false;

            }

            throw err;

        }

        /*
        Étape #2
        On valide les données
        Si une erreur de validation, on supprime les fichiers temporaires dans /tmp
        */

        try {

            const build = res.locals.body;


            const err = Validator.validate(build, {

                cpu: { required: true, type: VALIDATOR_TYPES.INTEGER, min: 1, max: 2147483647 },
                ram: { required: true, type: VALIDATOR_TYPES.INTEGER, min: 1, max: 2147483647 },
                gpu: { required: true, type: VALIDATOR_TYPES.INTEGER, min: 1, max: 2147483647 },
                motherboard: { required: true, type: VALIDATOR_TYPES.INTEGER, min: 1, max: 2147483647 },
                category: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },

            });






            if (Object.keys(err).length > 0) {



                ResponseManager.problem(req, res, PROBLEMS.VALIDATION_FAILED,
                    "Fields are missing or values are invalid.",
                    {
                        errors: err
                    }
                );

                return false;

            }

        } catch (err) {

            throw err;

        }

        /*
        Étape #3
        Déplacement des fichiers de 'tmp' à 'public'
        On conserve le GUID comme nom de fichier
        */



        /*
        Étape #4
        On modifie les données dans la BD
        */

        try {

            const data = res.locals.body;
            data.idBuild = res.locals.url.params.id;


            data.cpu = Number(data.cpu);
            data.ram = Number(data.ram);
            data.gpu = Number(data.gpu);
            data.motherboard = Number(data.motherboard);

            const success = await BuildModel.updateById(
                data.idBuild,
                data.cpu,
                data.ram,
                data.gpu,
                data.motherboard,
                data.category
            );


            if (success) {

                res.statusCode = 204;
                res.removeHeader('Content-Type');
                res.end();

                return true;

            }

            ResponseManager.problem(req, res, PROBLEMS.NOT_FOUND,
                "Resource does not exist."
            );

            return false;

        } catch (err) {

            if (err instanceof ErrorTypes.DuplicateEntryError) {

                ResponseManager.problem(req, res, PROBLEMS.DUPLICATE,
                    "Duplicate entry."
                );

                return false;

            }

            if (err instanceof ErrorTypes.DatabaseError) {

                ResponseManager.problem(req, res, PROBLEMS.SERVICE_UNAVAILABLE,
                    "Service Unavailable"
                );

                return false;

            }

            throw err;

        }

    },

    modify: async (req, res) => {

        try {

            const id = res.locals.url.params.id;

            await parseBody(req, res);
            const data = res.locals.body;

            // on définit la liste des données acceptées
            const allowedFields = ['category', 'ram', 'gpu', 'motherboard', 'cpu'];

            // on crée un nouvel objet avec juste les données acceptées
            // on doit nettoyer les données car la requête SQL sera dynamique

            const cleanData = allowedFields.reduce((acc, field) => {

                if (Object.hasOwn(data, field)) {
                    acc[field] = data[field];
                }

                return acc;

            }, {});

            // on s'assure qu'au moins une donnée est dans la liste
            const valid = Object.keys(cleanData).some(key => allowedFields.includes(key));

            if (valid) {

                const err = Validator.validate(cleanData, {

                    category: { required: false, type: VALIDATOR_TYPES.STRING, max: 252 },
                    ram: { required: false, type: VALIDATOR_TYPES.INTEGER, min: 1, max: 2147483647 },
                    gpu: { required: false, type: VALIDATOR_TYPES.INTEGER, min: 1, max: 2147483647 },
                    motherboard: { required: false, type: VALIDATOR_TYPES.INTEGER, min: 1, max: 2147483647 },
                    cpu: { required: false, type: VALIDATOR_TYPES.INTEGER, min: 1, max: 2147483647 }

                });


                for (const [key, value] of Object.entries(cleanData)) {

                    if (value === null || value === undefined || value === '') {

                        err[key] = "Invalid value.";

                    }

                }

                if (Object.keys(err).length > 0) {

                    ResponseManager.problem(req, res, PROBLEMS.VALIDATION_FAILED,
                        "Fields are missing or values are invalid.",
                        {
                            errors: err
                        }
                    );

                    return false;

                }
                const numericFields = [
                    'cpu',
                    'ram',
                    'gpu',
                    'motherboard'
                ];

                for (const field of numericFields) {

                    if (Object.hasOwn(cleanData, field)) {

                        cleanData[field] = Number(cleanData[field]);

                    }

                }

                const success = await BuildModel.modifyById(id, cleanData);

                if (success) {

                    res.statusCode = 204;
                    res.removeHeader('Content-Type');
                    res.end();

                    return true;

                }

                ResponseManager.problem(req, res, PROBLEMS.NOT_FOUND,
                    "Resource does not exist."
                );

                return false;

            } else {

                ResponseManager.problem(req, res, PROBLEMS.VALIDATION_FAILED,
                    "Fields are missing or values are invalid."
                );

                return false;

            }

        } catch (err) {

            if (err instanceof ErrorTypes.DuplicateEntryError) {

                ResponseManager.problem(req, res, PROBLEMS.DUPLICATE,
                    "Duplicate entry."
                );

                return false;

            }

            if (err instanceof ErrorTypes.DatabaseError) {

                ResponseManager.problem(req, res, PROBLEMS.SERVICE_UNAVAILABLE,
                    "Service Unavailable"
                );

                return false;

            }

            throw err;

        }

    }

};

export default BuildController;