import PartController from '#mvc-controllers/part-controller.js';
import { ROLES, VALIDATOR_TYPES } from '#configurations/constants.js';

export const partRoutes = [

    {
        pattern: '/parts',
        method: 'GET',
        handler: PartController.index,
        allow: [ROLES.ADMIN, ROLES.CLIENT]
    },

    {
        pattern: '/parts/:id',
        method: 'GET',
        handler: PartController.show,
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
        pattern: '/parts',
        method: 'POST',
        handler: PartController.create,
        allow: [ROLES.ADMIN, ROLES.CLIENT]
    },

    {
        pattern: '/parts/:id',
        method: 'DELETE',
        handler: PartController.destroy,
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
        pattern: '/parts/:id',
        method: 'PUT',
        handler: PartController.update,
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
        pattern: '/parts/:id',
        method: 'PATCH',
        handler: PartController.modify,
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