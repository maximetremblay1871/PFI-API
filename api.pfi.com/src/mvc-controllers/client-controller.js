import ClientModel from '#mvc-models/client-model.js';
import ClientView from '#mvc-views/client-view.js';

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
    UPLOAD_LIMIT
} from '#configurations/constants.js';

import AuthenticationManager from '#services/authentication-manager.js';

const UPLOAD_ALLOWED_TYPES = ['image/avif', 'image/webp'];

const ClientController = {

    index: async (req, res) => {

        try {

            const clients = await ClientModel.selectAll();

            ResponseManager.send(req, res, 200, ClientView.collection(clients));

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

            const client = await ClientModel.selectById(id);

            if (client) {

                ResponseManager.send(req, res, 200, ClientView.single(client));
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

            const client = res.locals.body;
            client.picture = res.locals.files.picture?.tempFilename ?? null;

            const err = Validator.validate(client, {

                companyName: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },
                email: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },
                picture: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },
                password: { required: true, type: VALIDATOR_TYPES.STRING, min: 8 }

            });

            if (typeof client.email !== 'string' ||
                client.email.length > 252 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(client.email)) {

                err.email = "Invalid email.";

            }

            if (typeof client.companyName !== 'string' ||
                client.companyName.trim().length === 0 ||
                client.companyName.length > 252) {

                err.companyName = "Invalid company name.";

            }

            if (typeof client.password !== 'string' ||
                client.password.length < 8 ||
                Buffer.byteLength(client.password, 'utf8') > 72) {

                err.password = "Invalid password.";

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

            const apiKey = AuthenticationManager.generateApiKey();
            const hash = AuthenticationManager.hashKey(apiKey);
            const pass_hash = await AuthenticationManager.hashPassword(data.password);

            data.role = 1;
            data.revoked = 0;

            data.id = await ClientModel.insertOne(
                data.companyName,
                data.email,
                data.picture,
                pass_hash,
                hash
            );

            res.setHeader('Location', res.locals.url.path + '/' + data.id);
            res.setHeader('Cache-Control', 'no-store');

            ResponseManager.send(req, res, 201, {
                ...ClientView.single(data),
                apiKey: apiKey
            });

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

            const success = await ClientModel.deleteById(id);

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

            const client = res.locals.body;
            client.picture = res.locals.files.picture?.tempFilename ?? null;

            const err = Validator.validate(client, {

                companyName: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },
                email: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },
                picture: { required: true, type: VALIDATOR_TYPES.STRING, max: 252 },
                revoked: { required: true, type: VALIDATOR_TYPES.INTEGER, min: 0, max: 1 }

            });

            if (typeof client.email !== 'string' ||
                client.email.length > 252 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(client.email)) {

                err.email = "Invalid email.";

            }

            if (typeof client.companyName !== 'string' ||
                client.companyName.trim().length === 0 ||
                client.companyName.length > 252) {

                err.companyName = "Invalid company name.";

            }

            if (![0, 1, '0', '1'].includes(client.revoked)) {

                err.revoked = "Invalid value.";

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
            data.id = res.locals.url.params.id;
            data.picture = res.locals.files.picture.tempFilename;
            data.revoked = Number(data.revoked);

            const success = await ClientModel.updateById(
                data.id,
                data.companyName,
                data.email,
                data.picture,
                data.revoked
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

            if (req.headers['content-type']?.includes('multipart/form-data')) {

                await parseMultipart(req, res, UPLOAD_LIMIT, UPLOAD_ALLOWED_TYPES, FOLDERS.TMP);

            } else {

                await parseBody(req, res);
                res.locals.files = {};

            }

            const data = res.locals.body;

            delete data.picture;

            if (res.locals.files.picture) {

                data.picture = res.locals.files.picture.tempFilename;

            }

            // on définit la liste des données acceptées
            const allowedFields = ['companyName', 'email', 'picture', 'revoked'];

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

                    companyName: { required: false, type: VALIDATOR_TYPES.STRING, max: 252 },
                    email: { required: false, type: VALIDATOR_TYPES.STRING, max: 252 },
                    picture: { required: false, type: VALIDATOR_TYPES.STRING, max: 252 },
                    revoked: { required: false, type: VALIDATOR_TYPES.INTEGER, min: 0, max: 1 }

                });

                if (Object.hasOwn(cleanData, 'email')) {

                    if (typeof cleanData.email !== 'string' ||
                        cleanData.email.length > 252 ||
                        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanData.email)) {

                        err.email = "Invalid email.";

                    }

                }

                if (Object.hasOwn(cleanData, 'companyName')) {

                    if (typeof cleanData.companyName !== 'string' ||
                        cleanData.companyName.trim().length === 0 ||
                        cleanData.companyName.length > 252) {

                        err.companyName = "Invalid company name.";

                    }

                }

                if (Object.hasOwn(cleanData, 'revoked') &&
                    ![0, 1, '0', '1'].includes(cleanData.revoked)) {

                    err.revoked = "Invalid value.";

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
                        {
                            errors: err
                        }
                    );

                    return false;

                }

                if (Object.hasOwn(cleanData, 'revoked')) {

                    cleanData.revoked = Number(cleanData.revoked);

                }

                if (res.locals.files.picture) {

                    await FileManager.move(
                        FOLDERS.TMP,
                        res.locals.files.picture.tempFilename,
                        FOLDERS.PUBLIC,
                        res.locals.files.picture.tempFilename
                    );

                }

                const success = await ClientModel.modifyById(id, cleanData);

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

                await FileManager.deleteRequestTempFiles(FOLDERS.TMP, res.locals.files);

                ResponseManager.problem(req, res, PROBLEMS.VALIDATION_FAILED,
                    "Fields are missing or values are invalid."
                );

                return false;

            }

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

    generateKey: async (req, res) => {

        try {

            const id = res.locals.url.params.id;

            const apiKey = AuthenticationManager.generateApiKey();
            const hash = AuthenticationManager.hashKey(apiKey);

            const success = await ClientModel.updateKeyById(id, hash);

            if (success) {

                res.setHeader('Cache-Control', 'no-store');

                ResponseManager.send(req, res, 201, {
                    apiKey: apiKey
                });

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

    }

};

export default ClientController;