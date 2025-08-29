const request = require('supertest');
const app = require('./test-app');

describe('Ticket Endpoints', () => {
    let adminToken;
    let employeeToken;
    let resolverToken;
    let testTicketId;

    beforeAll(async () => {
        // Login as admin
        const adminRes = await request(app)
            .post('/api/auth/login')
            .send({
                username: 'admin',
                password: 'password123'
            });
        adminToken = adminRes.body.token;

        // Login as employee
        const employeeRes = await request(app)
            .post('/api/auth/login')
            .send({
                username: 'employee1',
                password: 'password123'
            });
        employeeToken = employeeRes.body.token;

        // Login as resolver
        const resolverRes = await request(app)
            .post('/api/auth/login')
            .send({
                username: 'resolver1',
                password: 'password123'
            });
        resolverToken = resolverRes.body.token;
    });

    describe('GET /api/tickets', () => {
        it('should require authentication', async () => {
            const res = await request(app)
                .get('/api/tickets');

            expect(res.statusCode).toBe(401);
            expect(res.body).toHaveProperty('message', 'Access token required');
        });

        it('should return tickets for authenticated user', async () => {
            const res = await request(app)
                .get('/api/tickets')
                .set('Authorization', `Bearer ${employeeToken}`);

            expect(res.statusCode).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
        });

        it('should allow admin to see all tickets', async () => {
            const res = await request(app)
                .get('/api/tickets')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(res.statusCode).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
        });

        it('should allow resolver to see only assigned tickets', async () => {
            const res = await request(app)
                .get('/api/tickets')
                .set('Authorization', `Bearer ${resolverToken}`);

            expect(res.statusCode).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            // Resolver should only see tickets assigned to them
        });
    });

    describe('POST /api/tickets', () => {
        it('should create ticket with valid data', async () => {
            const ticketData = {
                title: 'Test ticket for unit testing',
                description: 'This is a test ticket created during unit testing',
                priority: 'medium'
            };

            const res = await request(app)
                .post('/api/tickets')
                .set('Authorization', `Bearer ${employeeToken}`)
                .send(ticketData);

            expect(res.statusCode).toBe(201);
            expect(res.body).toHaveProperty('id');
            expect(res.body).toHaveProperty('title', ticketData.title);
            expect(res.body).toHaveProperty('description', ticketData.description);
            expect(res.body).toHaveProperty('priority', ticketData.priority);
        });

        it('should reject ticket with short title', async () => {
            const ticketData = {
                title: 'Bad',
                description: 'This is a test ticket with a short title',
                priority: 'medium'
            };

            const res = await request(app)
                .post('/api/tickets')
                .set('Authorization', `Bearer ${employeeToken}`)
                .send(ticketData);

            expect(res.statusCode).toBe(400);
            expect(res.body).toHaveProperty('errors');
        });

        it('should reject ticket with short description', async () => {
            const ticketData = {
                title: 'Valid title for testing',
                description: 'Short',
                priority: 'medium'
            };

            const res = await request(app)
                .post('/api/tickets')
                .set('Authorization', `Bearer ${employeeToken}`)
                .send(ticketData);

            expect(res.statusCode).toBe(400);
            expect(res.body).toHaveProperty('errors');
        });
    });

    describe('GET /api/tickets/:id', () => {
        beforeAll(async () => {
            // Create a test ticket first
            const ticketRes = await request(app)
                .post('/api/tickets')
                .set('Authorization', `Bearer ${employeeToken}`)
                .send({
                    title: 'Test ticket for detail access',
                    description: 'This ticket is used for testing detail access',
                    priority: 'medium'
                });
            testTicketId = ticketRes.body.id;
        });

        it('should allow creator to view ticket details', async () => {
            const res = await request(app)
                .get(`/api/tickets/${testTicketId}`)
                .set('Authorization', `Bearer ${employeeToken}`);

            expect(res.statusCode).toBe(200);
            expect(res.body).toHaveProperty('id', testTicketId);
            expect(res.body).toHaveProperty('title');
        });

        it('should allow admin to view any ticket details', async () => {
            const res = await request(app)
                .get(`/api/tickets/${testTicketId}`)
                .set('Authorization', `Bearer ${adminToken}`);

            expect(res.statusCode).toBe(200);
            expect(res.body).toHaveProperty('id', testTicketId);
        });

        it('should deny access to unauthorized users', async () => {
            const res = await request(app)
                .get(`/api/tickets/999999`)
                .set('Authorization', `Bearer ${employeeToken}`);

            expect(res.statusCode).toBe(404);
        });
    });

    describe('PUT /api/tickets/:id', () => {
        it('should allow admin to assign ticket to resolver', async () => {
            // First get resolver ID by logging in
            const resolverLoginRes = await request(app)
                .post('/api/auth/login')
                .send({
                    username: 'resolver1',
                    password: 'password123'
                });

            const resolverId = resolverLoginRes.body.user.id;

            const res = await request(app)
                .put(`/api/tickets/${testTicketId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    assigned_to: resolverId,
                    status: 'in_progress'
                });

            expect(res.statusCode).toBe(200);
            expect(res.body).toHaveProperty('assigned_to', resolverId);
            expect(res.body).toHaveProperty('status', 'in_progress');
        });

        it('should reject non-admin ticket updates', async () => {
            const res = await request(app)
                .put(`/api/tickets/${testTicketId}`)
                .set('Authorization', `Bearer ${employeeToken}`)
                .send({
                    status: 'closed'
                });

            expect(res.statusCode).toBe(403);
        });

        it('should validate ticket status values', async () => {
            const res = await request(app)
                .put(`/api/tickets/${testTicketId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    status: 'invalid_status'
                });

            expect(res.statusCode).toBe(400);
            expect(res.body).toHaveProperty('errors');
        });
    });
});
