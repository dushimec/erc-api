import { UserController } from './src/controllers/user.controller';
import { Request, Response } from 'express';

async function testResend() {
    const req = {
        params: { id: 'cmkwhvsey0015i61vn1ymu4cc' },
        user: { id: 'some-admin-id', role: 'ADMIN' }, // Bypass middleware checks
        language: 'EN'
    } as unknown as Request;

    const res = {
        status: (code: number) => ({
            json: (data: any) => {
                console.log('Response Code:', code);
                console.log('Response Data:', JSON.stringify(data, null, 2));
            }
        })
    } as unknown as Response;

    const next = (err?: any) => {
        if (err) console.error('Next Error:', err);
    };

    try {
        await UserController.resendVerificationCode(req, res, next);
    } catch (err) {
        console.error('Caught Error:', err);
    }
}

testResend();
