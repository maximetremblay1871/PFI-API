import { ResponseManager, ErrorTypes } from '#tools';

import BuildModel from '#mvc-models/build-model.js';
import BuildViewV2 from '#mvc-views/build-view-v2.js';

import Redis from '#services/redis.js';

import { REDIS_KEYS } from '#configurations/constants.js';
import { PROBLEMS } from '#configurations/problems.js';

const BuildControllerV2 = {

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

            const keyWithSort = REDIS_KEYS.BUILDS.name + '_V2_' +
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

            ResponseManager.send(req, res, 200,
                BuildViewV2.collection(builds),
                {
                    'Content-Type': 'application/hal+json'
                }
            );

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

                ResponseManager.send(req, res, 200,
                    BuildViewV2.single(build),
                    {
                        'Content-Type': 'application/hal+json'
                    }
                );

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

export default BuildControllerV2;