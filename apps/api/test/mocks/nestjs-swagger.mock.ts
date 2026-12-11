const decoratorFactory =
  (..._factoryArgs: unknown[]) =>
  (..._decoratorArgs: unknown[]) =>
    undefined;

export const ApiProperty = decoratorFactory;
export const ApiPropertyOptional = decoratorFactory;
export const ApiOperation = decoratorFactory;
export const ApiBody = decoratorFactory;
export const ApiBadRequestResponse = decoratorFactory;
export const ApiTags = decoratorFactory;
export const ApiResponse = decoratorFactory;
export const ApiOkResponse = decoratorFactory;
export const ApiCreatedResponse = decoratorFactory;
export const ApiUnauthorizedResponse = decoratorFactory;
export const ApiForbiddenResponse = decoratorFactory;
export const ApiNotFoundResponse = decoratorFactory;
export const ApiExtraModels = decoratorFactory;

export class DocumentBuilder {
  setTitle() {
    return this;
  }
  setDescription() {
    return this;
  }
  setVersion() {
    return this;
  }
  addTag() {
    return this;
  }
  addBearerAuth() {
    return this;
  }
  build() {
    return {};
  }
}

export const SwaggerModule = {
  createDocument: () => ({}),
  setup: () => undefined,
};
