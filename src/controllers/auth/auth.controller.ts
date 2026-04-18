import type { Request, Response } from 'express';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import pool from '../../config/connection.js';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);


export const googleSignIn = async (req: Request, res: Response) => {
    const { idToken } = req.body;
    const googleClientId = process.env.GOOGLE_CLIENT_ID;

    if (!googleClientId) {
        console.error("Missing GOOGLE_CLIENT_ID in .env");
        return res.status(500).json({ status: 'error', message: 'Server configuration error' });
    }

    try {
        const ticket = await client.verifyIdToken({
            idToken,
            audience: googleClientId,
        });

        const payload = ticket.getPayload();
        if (!payload) throw new Error('Invalid Google payload');

        const google_id = payload.sub;
        const name = payload.name || 'Google User';
        const picture = payload.picture || null;

        const [rows]: any = await pool.execute(
            'SELECT * FROM users WHERE google_id = ?',
            [google_id]
        );

        let user;

        if (rows.length === 0) {
            // INSERT with explicit values to avoid 'undefined' errors
            const [result]: any = await pool.execute(
                'INSERT INTO users (google_id, name, picture, status, created_at) VALUES (?, ?, ?, ?, NOW())',
                [google_id, name, picture, 'active']
            );

            user = {
                id: result.insertId,
                google_id,
                name,
                picture,
                created_at: new Date()
            };
            console.log('New user created via Google Sign-In');
        } else {
            user = rows[0];

            // Update picture if it changed on Google's end
            if (picture && user.picture !== picture) {
                await pool.execute(
                    'UPDATE users SET picture = ? WHERE id = ?',
                    [picture, user.id]
                );
                user.picture = picture;
            }
            console.log('Returning user logged in');
        }

        // Generate the Internal JWT
        const internalToken = jwt.sign(
            {
                id: user.id,
                google_id: user.google_id,
                name: user.name,
                picture: user.picture
            },
            process.env.JWT_SECRET || 'fallback_secret',
            { expiresIn: '7d' }
        );

        return res.status(200).json({
            status: 'success',
            token: internalToken,
            user: {
                id: user.id,
                name: user.name,
                picture: user.picture,
                created_at: user.created_at
            }
        });

    } catch (error) {
        console.error('Google Auth Error:', error);
        return res.status(401).json({ status: 'error', message: 'Authentication failed' });
    }
};