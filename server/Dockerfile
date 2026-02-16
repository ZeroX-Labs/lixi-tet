FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN apk add --no-cache openssl
RUN npm install

COPY . .
RUN npx prisma generate

EXPOSE 3000

# Simple start script that waits for DB would be ideal, but for now we rely on restart policy
CMD ["sh", "-c", "npx prisma db push --accept-data-loss && npm start"]
