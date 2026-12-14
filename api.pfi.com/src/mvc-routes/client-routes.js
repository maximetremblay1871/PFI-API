import ClientController from '#mvc-controllers/client-controller.js';
import { ROLES, VALIDATOR_TYPES } from '#configurations/constants.js';

export const clientRoutes = [

    {
        pattern: '/clients',
        method: 'GET',
        handler: ClientController.index,
        allow: [ROLES.ADMIN]
    },

    {
        pattern: '/clients/:id',
        method: 'GET',
        handler: ClientController.show,
        allow: [ROLES.ADMIN],
        validateParams: {
            id: {
                required: true,
                type: VALIDATOR_TYPES.INTEGER,
                min: 1
            }
        }
    },

    {
        pattern: '/clients',
        method: 'POST',
        handler: ClientController.create,
        allow: [ROLES.ADMIN]
    },

    {
        pattern: '/clients/:id',
        method: 'DELETE',
        handler: ClientController.destroy,
        allow: [ROLES.ADMIN],
        validateParams: {
            id: {
                required: true,
                type: VALIDATOR_TYPES.INTEGER,
                min: 1
            }
        }
    },

    {
        pattern: '/clients/:id',
        method: 'PUT',
        handler: ClientController.update,
        allow: [ROLES.ADMIN],
        validateParams: {
            id: {
                required: true,
                type: VALIDATOR_TYPES.INTEGER,
                min: 1
            }
        }
    },

    {
        pattern: '/clients/:id',
        method: 'PATCH',
        handler: ClientController.modify,
        allow: [ROLES.ADMIN],
        validateParams: {
            id: {
                required: true,
                type: VALIDATOR_TYPES.INTEGER,
                min: 1
            }
        }
    },

    {
        pattern: '/clients/:id/key',
        method: 'POST',
        handler: ClientController.generateKey,
        allow: [ROLES.ADMIN],
        validateParams: {
            id: {
                required: true,
                type: VALIDATOR_TYPES.INTEGER,
                min: 1
            }
        }
    }

];

/*
    Notez qu'il n'y a pas de 'export default' à la fin

    Cet exemple n'est pas relié spécifiquement aux routes,
    c'est simplement pour montrer une autre façon
    d'exporter des éléments d'un module
*/