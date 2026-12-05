import ApiController from '#mvc-controllers/api-controller.js';

export const apiRoutes = [

    { pattern: '/', method: 'GET', handler: ApiController.index,
        authentication: false
    },

];