import PartModel from '#mvc-models/part-model.js';
import PartView from '#mvc-views/part-view.js';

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

const PartController = {

    index: async (req, res) => {

        try {

            const allowedColumns = ['name', 'price'];
            const allowedOrders = ['asc', 'desc'];
            let sortData = {};

            const query = res.locals.url.query ?? {};

            const category = query.category ?? null;

            if (Object.hasOwn(query, 'sort') && allowedColumns.includes(query.sort)) {

                const value = Object.hasOwn(query, 'order') && allowedOrders.includes(query.order) ? query.order : 'asc';
                sortData[query.sort] = value;

            }

            const keyWithSort = REDIS_KEYS.PARTS.name + '_' +
                JSON.stringify(category) + '_' +
                Object.entries(sortData).map(([key, val]) => `${key}-${val}`).join("_");

            let parts = undefined;

            const exists = await Redis.exists(keyWithSort);

            if (exists) {

                const jsonString = await Redis.get(keyWithSort);
                parts = JSON.parse(jsonString);

            } else {

                parts = await PartModel.selectAll(sortData, category);
                await Redis.setEx(keyWithSort, JSON.stringify(parts), REDIS_KEYS.PARTS.expire);

            }

            ResponseManager.send(req, res, 200, PartView.collection(parts));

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

            const part = await PartModel.selectById(id);

            if (part) {

                ResponseManager.send(req, res, 200, PartView.single(part));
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

            const part = res.locals.body;
            part.picture = res.locals.files.picture?.tempFilename ?? null;

            const err = Validator.validate(part, {

                category: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },
                name: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },
                description: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },
                picture: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },
                price: { required: true, type: VALIDATOR_TYPES.INTEGER, min: 1, max: 2147483647 },

            });

            const allowedCategories = ['cpu', 'gpu', 'ram', 'motherboard'];

            if (!allowedCategories.includes(part.category)) {

                err.category = "Invalid category.";

            }

            if (Object.keys(err).length > 0) {

                await FileManager.deleteRequestTempFiles(FOLDERS.TMP, res.locals.files);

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

        try {

            await FileManager.move(
                FOLDERS.TMP,
                res.locals.files.picture.tempFilename,
                FOLDERS.PUBLIC,
                res.locals.files.picture.tempFilename
            );

        } catch (err) {

            throw err;

        }

        /*
        Étape #4
        On insère les données dans la BD
        */

        try {

            const data = res.locals.body;
            data.picture = res.locals.files.picture.tempFilename;
            data.price = Number(data.price);

            data.idPart = await PartModel.insertOne(
                data.category,
                data.name,
                data.description,
                data.picture,
                data.price
            );

            res.setHeader('Location', res.locals.url.path + '/' + data.idPart);

            ResponseManager.send(req, res, 201, PartView.single(data));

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

            const success = await PartModel.deleteById(id);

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

            const part = res.locals.body;
            part.picture = res.locals.files.picture?.tempFilename ?? null;

            const err = Validator.validate(part, {

                category: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },
                name: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },
                description: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },
                picture: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },
                price: { required: true, type: VALIDATOR_TYPES.INTEGER, min: 1, max: 2147483647 },

            });

            const allowedCategories = ['cpu', 'gpu', 'ram', 'motherboard'];

            if (!allowedCategories.includes(part.category)) {

                err.category = "Invalid category.";

            }

            if (Object.keys(err).length > 0) {

                await FileManager.deleteRequestTempFiles(FOLDERS.TMP, res.locals.files);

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

        try {

            await FileManager.move(
                FOLDERS.TMP,
                res.locals.files.picture.tempFilename,
                FOLDERS.PUBLIC,
                res.locals.files.picture.tempFilename
            );

        } catch (err) {

            throw err;

        }

        /*
        Étape #4
        On modifie les données dans la BD
        */

        try {

            const data = res.locals.body;
            data.idPart = res.locals.url.params.id;
            data.picture = res.locals.files.picture.tempFilename;
            data.price = Number(data.price);

            const success = await PartModel.updateById(
                data.idPart,
                data.category,
                data.name,
                data.description,
                data.picture,
                data.price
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

     

        try {

            await parseMultipart(req, res, UPLOAD_LIMIT, UPLOAD_ALLOWED_TYPES, FOLDERS.TMP);

        } catch (err) {

            if (err instanceof ErrorTypes.MimeTypeError) {

                ResponseManager.problem(req, res, PROBLEMS.UNSUPPORTED_MEDIA_TYPE, err.message);
                return false;

            }

            if (err instanceof ErrorTypes.FileSizeError) {

                ResponseManager.problem(req, res, PROBLEMS.CONTENT_TOO_LARGE, err.message);
                return false;

            }

            throw err;

        }

        const data = res.locals.body;

    

        const allowedFields = ['category', 'name', 'description', 'price'];

        const cleanData = allowedFields.reduce((acc, field) => {

            if (Object.hasOwn(data, field)) {
                acc[field] = data[field];
            }

            return acc;

        }, {});

    

        const picture = res.locals.files.picture;

        if (picture) {
            cleanData.picture = picture.tempFilename;
        }

      

        const valid = Object.keys(cleanData).length > 0;

        if (!valid) {

            await FileManager.deleteRequestTempFiles(FOLDERS.TMP, res.locals.files);

            ResponseManager.problem(req, res, PROBLEMS.VALIDATION_FAILED,
                "Fields are missing or values are invalid."
            );

            return false;

        }

        const err = Validator.validate(cleanData, {

            category: { required: false, type: VALIDATOR_TYPES.STRING, max: 252 },
            name: { required: false, type: VALIDATOR_TYPES.STRING, max: 252 },
            description: { required: false, type: VALIDATOR_TYPES.STRING, max: 252 },
            picture: { required: false, type: VALIDATOR_TYPES.STRING, max: 252 },
            price: { required: false, type: VALIDATOR_TYPES.INTEGER, min: 1, max: 2147483647 },

        });

        const allowedCategories = ['cpu', 'gpu', 'ram', 'motherboard'];

        if (Object.hasOwn(cleanData, 'category') && !allowedCategories.includes(cleanData.category)) {

            err.category = "Invalid category.";

        }

        for (const [key, value] of Object.entries(cleanData)) {

            if (value === null || value === undefined || value === '') {

                err[key] = "Invalid value.";

            }

        }

        if (Object.keys(err).length > 0) {

            await FileManager.deleteRequestTempFiles(FOLDERS.TMP, res.locals.files);

            ResponseManager.problem(req, res, PROBLEMS.VALIDATION_FAILED,
                "Fields are missing or values are invalid.",
                { errors: err }
            );

            return false;

        }

    
     

        if (picture) {

            await FileManager.move(
                FOLDERS.TMP,
                picture.tempFilename,
                FOLDERS.PUBLIC,
                picture.tempFilename
            );

        }

      

        if (Object.hasOwn(cleanData, 'price')) {
            cleanData.price = Number(cleanData.price);
        }

        const success = await PartModel.modifyById(id, cleanData);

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

            ResponseManager.problem(req, res, PROBLEMS.DUPLICATE, "Duplicate entry.");
            return false;

        }

        if (err instanceof ErrorTypes.DatabaseError) {

            ResponseManager.problem(req, res, PROBLEMS.SERVICE_UNAVAILABLE, "Service Unavailable");
            return false;

        }

        throw err;

    }

},


};

export default PartController;