FROM node:22-alpine

WORKDIR /app

# Copia os manifests primeiro para aproveitar o cache de layers do Docker
COPY package*.json ./

RUN npm install

# Copia o restante do código
COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]
