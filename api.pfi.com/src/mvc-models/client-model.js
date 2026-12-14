import pool from '#services/db.js';
import { handleDBError } from '#tools';

const ClientModel = {

    selectAll: async () => {

        try {

            const query = "select id, companyName, email, picture, role, revoked from user where role = 1";

            const rows = await pool.query(query);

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
                "select id, companyName, email, picture, role, revoked from user where id = :id and role = 1",
                params
            );

            return row;

        } catch (err) {

            handleDBError(err);

        }

    },

    insertOne: async (companyName, email, picture, pass_hash, hash) => {

        try {

            const params = {
                companyName,
                email,
                picture,
                pass_hash,
                hash
            };

            const result = await pool.query(
                "insert into user (companyName, email, picture, pass_hash, hash, role, revoked) values (:companyName, :email, :picture, :pass_hash, :hash, 1, 0)",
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
                "delete from user where id = :id and role = 1",
                params
            );

            return result.affectedRows > 0;

        } catch (err) {

            handleDBError(err);

        }

    },

    updateById: async (id, companyName, email, picture, revoked) => {

        try {

            const params = {
                id,
                companyName,
                email,
                picture,
                revoked
            };

            const result = await pool.query(
                "update user set companyName = :companyName, email = :email, picture = :picture, revoked = :revoked where id = :id and role = 1",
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
                'companyName',
                'email',
                'picture',
                'revoked'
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

            const query = "update user set " + fields.join(', ') + " where id = :id and role = 1";

            const result = await pool.query(query, params);

            return result.affectedRows > 0;

        } catch (err) {

            handleDBError(err);

        }

    },

    updateKeyById: async (id, hash) => {

        try {

            const params = {
                id,
                hash
            };

            const result = await pool.query(
                "update user set hash = :hash where id = :id and role = 1",
                params
            );

            return result.affectedRows > 0;

        } catch (err) {

            handleDBError(err);

        }

    }

};

export default ClientModel;