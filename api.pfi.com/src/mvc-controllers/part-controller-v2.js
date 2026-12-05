import { ResponseManager, ErrorTypes } from '#tools';

import PartModel from '#mvc-models/part-model.js';
import PartViewV2 from '#mvc-views/part-view-v2.js';

import Redis from '#services/redis.js';

import { REDIS_KEYS } from '#configurations/constants.js';
import { PROBLEMS } from '#configurations/problems.js';

const PartControllerV2 = {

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

            const keyWithSort = REDIS_KEYS.PARTS.name + '_V2_' +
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

            ResponseManager.send(req, res, 200,
                PartViewV2.collection(parts),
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

            const part = await PartModel.selectById(id);

            if (part) {

                ResponseManager.send(req, res, 200,
                    PartViewV2.single(part),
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

export default PartControllerV2;