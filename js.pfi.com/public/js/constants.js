export const API_DOMAIN = 'http://api.pfi.com:3010';  // changed  must add .com
export const API_CDN = 'http://cdn.pfi.com:8080/'; // changed
// export const API_KEY = 'api_sk_dev_xYhXX8FWSobNiofGEBl3i-10KLVJXOoaUxFDxFYFDfU';   // JWT COOKIE INSTEAD

export const METHOD = Object.freeze({
    get : 'GET',
    post : 'POST',
    delete : 'DELETE',
    put : 'PUT',
    patch : 'PATCH'
});

// Catalogue de routes disponibles
export const ROUTE = Object.freeze({
    
    // Structure de base
    clients : '/clients', // changed to clients

    // Structure avancée permettant des informations supplémentaires
    getProducts : { route : '/clients', method : METHOD.get },
    createProduct : { route : '/clients', method : METHOD.post },
    deleteProduct : { route : '/clients', method : METHOD.delete },
    updateProduct : { route : '/clients', method : METHOD.put },
    modifyProduct : { route : '/clients', method : METHOD.patch },

    generateClientKey : { route : '/clients', method : METHOD.post },  // new
    login : { route : '/auth/jwtcookie/login', method : METHOD.post },  // new
    logout : { route : '/auth/jwtcookie/logout', method : METHOD.post }  // new
});

export const HEADER = Object.freeze({
    contentType : 'Content-Type',
    location : 'Location',
    apiKey : 'X-Api-Key'
});

export const CONTENT_TYPE = Object.freeze({
    formUrlEncoded : 'application/x-www-form-urlencoded',
    applicationJson : 'application/json',
    multipartFormData : 'multipart/form-data'
});

export const HTTP_STATUS = Object.freeze({
    OK : 200,
    Created : 201,
    NoContent : 204,
    BadRequest : 400,
    NotFound : 404, 
    MethodNotAllowed : 405,
    Conflict : 409,
    InternalServerError : 500,
    ServiceUnavailable : 503,
    UnsupportedMediaType : 415,
    ContentTooLarge : 413,
});

export const TEXT = Object.freeze({    // changed from products to clients
    
    errorOccurred : 'An error has occurred',
    fieldsMissingValuesInvalid : 'Fields are missing or values are invalid',
    unsupportedMediaType : 'The file Media Type is unsupported',
    contentTooLarge : 'The file size is too Large',

    clientCreated : 'The client has been created',
    clientEmailAlreadyExists : 'The client email already exists',
    clientSaved : 'The client has been saved',
    clientNotExists : 'The client does not exist',
    clientDeleted : 'The client has been deleted',
    
});

export const CLIENT = Object.freeze({  // changed from products to clients
    id : 'id',
    companyName : 'companyName',
    picture : 'picture',
    email : 'email',
    password : 'password',
    revoked : 'revoked',
    role : 'role',
    apiKey : 'apiKey'
});

