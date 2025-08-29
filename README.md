# Tech Ticketing System

A full-stack PERN (PostgreSQL, Express, React, Node.js) application for managing technical support tickets with role-based authentication and comprehensive form validation.

## Features

### User Roles

- **Employee**: Submit new tickets and view only their created tickets
- **Admin**: View all tickets, assign tickets to resolvers, set priorities and deadlines, manage users
- **Resolver**: Handle assigned tickets (can be assigned by admins)

### Core Functionality

- Role-based authentication and authorization
- Create, view, update, and manage support tickets
- Priority levels: Low, Medium, High, Urgent
- Status tracking: Open, In Progress, Resolved, Closed
- Ticket assignment system
- Deadline management
- Form validation using Formik + Yup
- Responsive design

## Tech Stack

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **Jest** - Testing framework

### Frontend

- **React** (TypeScript) - UI framework
- **React Router** - Navigation
- **Formik** - Form management
- **Yup** - Form validation
- **Axios** - HTTP client
- **CSS3** - Styling

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation & Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd Alive Taskv2
```

### 2. Database Setup

1. Install and start PostgreSQL
2. Create a database named `tech_ticketing`:

```sql
CREATE DATABASE tech_ticketing;
```

### 3. Backend Setup

```bash
cd backend
npm install

# Create environment file
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/tech_ticketing
JWT_SECRET=your-jwt-secret-key-here
NODE_ENV=development
```

Initialize the database:

```bash
npm run init-db
```

### 4. Frontend Setup

```bash
cd ../frontend
npm install
```

## Running the Application

### Start Backend Server

```bash
cd backend
npm run dev
```

The server will run on `http://localhost:5000`

### Start Frontend Development Server

```bash
cd frontend
npm start
```

The client will run on `http://localhost:3000`

## Default User Accounts

After running the database initialization, you can use these accounts:

| Role     | Username  | Password    |
| -------- | --------- | ----------- |
| Admin    | admin     | password123 |
| Employee | employee1 | password123 |
| Employee | employee2 | password123 |
| Resolver | resolver1 | password123 |
| Resolver | resolver2 | password123 |

## API Endpoints

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Tickets

- `GET /api/tickets` - Get tickets (filtered by role)
- `GET /api/tickets/:id` - Get specific ticket
- `POST /api/tickets` - Create new ticket
- `PUT /api/tickets/:id` - Update ticket (admin only)
- `DELETE /api/tickets/:id` - Delete ticket (admin only)
- `GET /api/tickets/stats/overview` - Get ticket statistics (admin only)

### Users

- `GET /api/users` - Get all users (admin only)
- `GET /api/users/resolvers` - Get resolvers for assignment (admin only)
- `GET /api/users/profile` - Get current user profile

## Testing

### Backend Tests

```bash
cd backend
npm test
```

The test suite includes:

- Authentication endpoint tests
- Ticket management tests
- Input validation tests
- Authorization tests

### Test Coverage

- Authentication flow (login/register)
- Ticket CRUD operations
- Role-based access control
- Input validation
- Error handling

## Database Schema

### Users Table

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) CHECK (role IN ('employee', 'admin', 'resolver')) DEFAULT 'employee',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tickets Table

```sql
CREATE TABLE tickets (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high', 'urgent')) DEFAULT 'medium',
  status VARCHAR(20) CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')) DEFAULT 'open',
  created_by INTEGER REFERENCES users(id) ON DELETE CASCADE,
  assigned_to INTEGER REFERENCES users(id) ON DELETE SET NULL,
  deadline TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Project Structure

```
Alive Taskv2/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── database/
│   │   │   ├── connection.js
│   │   │   └── init.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   └── Ticket.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── tickets.js
│   │   │   └── users.js
│   │   └── app.js
│   ├── tests/
│   │   ├── auth.test.js
│   │   ├── tickets.test.js
│   │   └── setup.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   └── layout/
│   │   ├── context/
│   │   │   └── AuthContext.tsx
│   │   ├── pages/
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── TicketList.tsx
│   │   │   └── CreateTicket.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── package.json
│   └── .env
└── README.md
```

## Development

### Adding New Features

1. Backend: Add routes in `src/routes/`, models in `src/models/`
2. Frontend: Add components in `src/components/`, pages in `src/pages/`
3. Update API service in `src/services/api.ts`
4. Add tests in `backend/tests/`

### Code Style

- Backend: ES6+ JavaScript with CommonJS modules
- Frontend: TypeScript with functional components and hooks
- Consistent indentation (2 spaces)
- Meaningful variable and function names

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- SQL injection prevention with parameterized queries
- CORS protection
- Role-based authorization

## Future Enhancements

- Email notifications
- File attachments
- Ticket comments/history
- Advanced search and filtering
- Dashboard with analytics
- Real-time updates with WebSocket
- Mobile app

## Troubleshooting

### Common Issues

1. **Database Connection Error**

   - Verify PostgreSQL is running
   - Check DATABASE_URL in .env file
   - Ensure database exists

2. **Frontend API Errors**

   - Verify backend server is running on port 5000
   - Check REACT_APP_API_URL in frontend/.env

3. **Authentication Issues**
   - Clear localStorage: `localStorage.clear()`
   - Verify JWT_SECRET is set in backend .env

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Submit a pull request

## License

MIT License - see LICENSE file for details
