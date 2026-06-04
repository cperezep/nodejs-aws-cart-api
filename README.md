# nodejs-aws-cart-api

## Task 8 Setup (Lambda + API Gateway + RDS)

This repository includes:

- NestJS cart API code in `src/`
- A separate CDK project in `cdk/`

### 1. Install dependencies

```bash
npm install
cd cdk && npm install && cd ..
```

### 2. Configure environment

Create `.env` from `env.example` and update values:

```bash
cp env.example .env
```

Required values for deployment/runtime:

- `DB_NAME`
- `DB_USERNAME`
- `PRODUCT_SERVICE_URL` (your products API base URL)

CDK will generate and manage DB password in AWS Secrets Manager and pass it to Lambda.

### 3. Build and synth

```bash
npm run build
cd cdk && npm run build && npm run synth && cd ..
```

### 4. Deploy stack

```bash
cd cdk
npm run bootstrap
npm run deploy -- CartServiceStack
```

Deployment outputs include:

- `ApiUrl` (cart API Gateway URL)
- `DbEndpoint`
- `DbSecretArn`

### 5. Cart API endpoints

- `GET /api/profile/cart`
- `PUT /api/profile/cart`
- `DELETE /api/profile/cart`
- `PUT /api/profile/cart/order`
- `GET /api/profile/cart/order`
- `GET /api/profile/cart/total`

## Frontend Integration

In the frontend repository, set:

```bash
VITE_CART_API_ENDPOINT=<ApiUrl-without-trailing-slash>/api
```

Example:

```bash
VITE_CART_API_ENDPOINT=https://xxxx.execute-api.eu-west-1.amazonaws.com/prod/api
```

The frontend cart hooks use this endpoint for cart interactions.

## Installation

```bash
npm install
```



## Running the app

```bash
# development
npm run start

# watch mode
npm run start:dev

# production mode
npm run start:prod
```


## Test

```bash
# unit tests
npm run test

# e2e tests
npm run test:e2e

# test coverage
npm run test:cov
```

### Create user and get auth token

register user with `POST` http://localhost:4000/api/auth/register

Body:
```json
{
  "name": "your_github_login",
  "password": "TEST_PASSWORD"
}
```

**get token** with `POST` http://localhost:4000/api/auth/login

Body
```json
{
  "username": "your_github_login",
  "password": "TEST_PASSWORD"
}
```
Response
```json
{
  "token_type": "Basic",
  "access_token": "eW91ckdpdGh1YkxvZ2luOlRFU1RfUEFTU1dPUkQ="
}

```

**Or you can do it with bash script, make sure you have installed `curl` in your system**

Put content of env.example to .env and **update credentials**:
```bash
cat env.example > .env
```

Create user and get token
```bash
./get-token.sh
```
if command failed make script executable
```bash
chmod +x ./get-token.sh
```

