import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'L_Shop API',
      version: '1.0.0',
      description: 'API для интернет-магазина',
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'Локальный сервер',
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'userId',
        },
      },
      schemas: {
        Product: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Наушники' },
            price: { type: 'number', example: 2990 },
            category: { type: 'string', example: 'Электроника' },
            description: { type: 'string', example: 'Беспроводные наушники' },
            stock: { type: 'integer', example: 15 },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            email: { type: 'string', example: 'user@mail.ru' },
            name: { type: 'string', example: 'Иван' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Cart: {
          type: 'object',
          properties: {
            userId: { type: 'integer', example: 1 },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productId: { type: 'integer' },
                  quantity: { type: 'integer' },
                  product: { $ref: '#/components/schemas/Product' },
                },
              },
            },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts'], // пути к файлам с аннотациями
};

export const specs = swaggerJsdoc(options);