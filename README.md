# Authentication Service

A robust authentication service built with Node.js, Express, and TypeScript that provides OTP-based authentication with rate limiting and IP blocking capabilities for the E-Order and BI Login application.

## Features

- OTP Generation and Verification
- Rate Limiting with Redis
- IP Blocking for suspicious activities
- Email Integration for OTP delivery
- Health Check Endpoints
- Graceful Shutdown Handling

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: Redis (for rate limiting and OTP storage)
- **Email**: Nodemailer
- **Rate Limiting**: express-rate-limit
- **Development**: tsx, nodemon

## Prerequisites

- Node.js (v14 or higher)
- Redis Server
- Environment variables (see Configuration section)

## Installation

1. Clone the repository:

```bash
git clone https://github.com/yourusername/auth-service.git
cd auth-service
```

2. Install dependencies:

```bash
npm install
```

3. Open the `.env.example` file and create a `.env` file in the root directory with the same variables:

```bash
PORT=5177
REDIS_HOST=localhost
REDIS_PORT=6379
```

4. Start the server:

```bash
npm start
```

5. The server will be available at `http://localhost:5177`
