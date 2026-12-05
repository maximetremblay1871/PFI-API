import pool from '#services/db.js';
import { handleDBError } from '#tools';

const PartModel = {

    selectAll: async (sortData = {}, category = null) => {

        try {

            let query = "select idPart, category, name, description, picture, price from part";
            const params = {};
            const sort = [];

            if (category) {
                query += " where category = :category";
                params.category = category;
            }

            const allowedColumns = ['name', 'price'];
            const allowedOrders = ['asc', 'desc'];

            for (const [key, value] of Object.entries(sortData)) {

                if (allowedColumns.includes(key) && allowedOrders.includes(value)) {
                    sort.push(key + ' ' + value.toUpperCase());
                }

            }

            if (sort.length > 0) {
                query += ' order by ' + sort.join(', ');
            }

            const rows = await pool.query(query, params);

            return rows;

        } catch (err) {

            handleDBError(err);

        }

    },

    selectById: async (id) => {

        try {

            const params = {
                id
            };

            const [row] = await pool.query(
                "select idPart, category, name, description, picture, price from part where idPart = :id",
                params
            );

            return row;

        } catch (err) {

            handleDBError(err);

        }

    },

    insertOne: async (category, name, description, picture, price) => {

        try {

            const params = {
                category,
                name,
                description,
                picture,
                price
            };

            const result = await pool.query(
                "insert into part (category, name, description, picture, price) values (:category, :name, :description, :picture, :price)",
                params
            );

            return Number(result.insertId);

        } catch (err) {

            handleDBError(err);

        }

    },

    deleteById: async (id) => {

        try {

            const params = {
                id
            };

            const result = await pool.query(
                "delete from part where idPart = :id",
                params
            );

            return result.affectedRows > 0;

        } catch (err) {

            handleDBError(err);

        }

    },

    updateById: async (id, category, name, description, picture, price) => {

        try {

            const params = {
                id,
                category,
                name,
                description,
                picture,
                price
            };

            const result = await pool.query(
                "update part set category = :category, name = :name, description = :description, picture = :picture, price = :price where idPart = :id",
                params
            );

            return result.affectedRows > 0;

        } catch (err) {

            handleDBError(err);

        }

    },

    modifyById: async (id, data) => {

        try {

            const allowedFields = [
                'category',
                'name',
                'description',
                'picture',
                'price'
            ];

            const params = {
                id
            };

            const fields = [];

            for (const [key, value] of Object.entries(data)) {

                if (allowedFields.includes(key)) {
                    fields.push(`${key} = :${key}`);
                    params[key] = value;
                }

            }

            if (fields.length === 0) {
                return false;
            }

            const query = "update part set " + fields.join(', ') + " where idPart = :id";

            const result = await pool.query(query, params);

            return result.affectedRows > 0;

        } catch (err) {

            handleDBError(err);

        }

    }

};

export default PartModel;