import PartControllerV2 from '#mvc-controllers/part-controller-v2.js';
import { ROLES, VALIDATOR_TYPES } from '#configurations/constants.js';

export const partRoutesV2 = [

    {
        pattern: '/v2/parts',
        method: 'GET',
        handler: PartControllerV2.index,
        allow: [ROLES.ADMIN, ROLES.CLIENT]
    },


    // NEW FOR PFI
    {
        pattern: '/v2/parts/:id',
        method: 'GET',
        handler: PartControllerV2.show,
        allow: [ROLES.ADMIN, ROLES.CLIENT],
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