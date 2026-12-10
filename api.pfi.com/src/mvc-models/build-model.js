import pool from '#services/db.js';
import { handleDBError } from '#tools';

const BuildModel = {

    selectAll: async (sortData = {}, category = null) => {

        try {

            let query = "select idBuild, cpu, ram, gpu, motherboard,category from build";
            const params = {};
            const sort = [];

            if (category) {
                query += " where category = :category";
                params.category = category;
            }

            const allowedColumns = ['idBuild', 'category'];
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
                "select idBuild, cpu, ram, gpu, motherboard, category from build where idBuild = :id",
                params
            );

            return row;

        } catch (err) {

            handleDBError(err);

        }

    },

    insertOne: async (cpu, ram, gpu, motherboard, category) => {

        try {

            const params = {
                cpu,
                ram,
                gpu,
                motherboard,
                category
            };

            const result = await pool.query(
                "insert into build (cpu, ram, gpu, motherboard, category) values (:cpu, :ram, :gpu, :motherboard, :category)",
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
                "delete from build where idBuild = :id",
                params
            );

            return result.affectedRows > 0;

        } catch (err) {

            handleDBError(err);

        }

    },

    updateById: async (id, cpu, ram, gpu, motherboard, category) => {

        try {

            const params = {
                id,
                cpu,
                ram,
                gpu,
                motherboard,
                category
            };

            const result = await pool.query(
                "update build set cpu = :cpu, ram = :ram, gpu = :gpu, motherboard = :motherboard, category = :category where idBuild = :id",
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
                'cpu',
                'ram',
                'gpu',
                'motherboard'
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

            const query = "update build set " + fields.join(', ') + " where idBuild = :id";

            const result = await pool.query(query, params);

            return result.affectedRows > 0;

        } catch (err) {

            handleDBError(err);

        }

    }

};

export default BuildModel;