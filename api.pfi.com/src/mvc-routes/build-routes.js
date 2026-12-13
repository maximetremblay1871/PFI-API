import BuildController from '#mvc-controllers/build-controller.js';
import { ROLES, VALIDATOR_TYPES } from '#configurations/constants.js';

export const buildRoutes = [

    {
        pattern: '/builds',
        method: 'GET',
        handler: BuildController.index,
        allow: [ROLES.ADMIN, ROLES.CLIENT]
    },

    {
        pattern: '/builds/:id',
        method: 'GET',
        handler: BuildController.show,
        allow: [ROLES.ADMIN, ROLES.CLIENT],
        validateParams: {
            id: {
                required: true,
                type: VALIDATOR_TYPES.INTEGER,
                min: 1
            }
        }
    },

    {
        pattern: '/builds',
        method: 'POST',
        handler: BuildController.create,
        allow: [ROLES.ADMIN, ROLES.CLIENT]
    },

    {
        pattern: '/builds/:id',
        method: 'DELETE',
        handler: BuildController.destroy,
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
        pattern: '/builds/:id',
        method: 'PUT',
        handler: BuildController.update,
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
        pattern: '/builds/:id',
        method: 'PATCH',
        handler: BuildController.modify,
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