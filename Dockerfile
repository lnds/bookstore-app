FROM node:16-bullseye

RUN ln -sf /usr/bin/python3 /usr/bin/python

WORKDIR /app

COPY package.json ./
RUN npm install --build-from-source

COPY . .

EXPOSE 3000

CMD ["node", "app.js"]
