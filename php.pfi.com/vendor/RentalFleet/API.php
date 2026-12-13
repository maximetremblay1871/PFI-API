<?php

require_once VENDOR . '/RentalFleet/exceptions.php';
require_once VENDOR . '/RentalFleet/constants.php';
require_once VENDOR . '/RentalFleet/tools.php';
require_once VENDOR . '/RentalFleet/Curl.php';
class API
{

    private static function extractJwtCookie(string $cookie): void
    {

        $cookieParts = explode(';', $cookie, 2);
        $cookieValue = trim($cookieParts[0]);

        if (str_starts_with($cookieValue, 'token=')) {
            $_SESSION['jwt_cookie'] = $cookieValue;
        }
    }
    private static function saveJwtCookie(array $headers): void {

    $setCookie = $headers['set-cookie'] ?? null;

    if (!$setCookie) {
        return;
    }

    // Si plusieurs cookies sont retournés
    if (is_array($setCookie)) {
        foreach ($setCookie as $cookie) {
            self::extractJwtCookie($cookie);
        }
    } else {
        self::extractJwtCookie($setCookie);
    }
}

    // Demande à Curl d'envoyer la requête et gère les exceptions de connexion
    // Va éventuellement gérer l'authentification avec l'API
    private static function loginAndRequest(
        string $method,
        string $route,
        array $headers = [],
        array $data = [],
        int $connectTimeout = 3,
        int $timeout = 5
    ) {

        try {

            
            $headers[] = 'X-Api-Key: ' . RENTALFLEET_API_KEY;
            if (isset($_SESSION['jwt_cookie'])) {
                $headers[] = 'Cookie: ' . $_SESSION['jwt_cookie'];
            }

            // Fait la requête à l'API
            $response = Curl::send(
                method: $method,
                route: $route,
                headers: $headers,
                data: $data,
                connectTimeout: $connectTimeout,
                timeout: $timeout
            );

            [$status, $headers, $body] = array_values($response);
            self::saveJwtCookie($headers);

            return [
                'status' => $status,
                'headers' => $headers,
                'body' => $body
            ];

        } catch (ApiConnectTimeoutException | ApiResponseTimeoutException | ApiUnavailableException $e) {

            // Pour le moment on ne fait rien          
              error_log($e->getMessage());

    return [
        'status' => 0,
        'headers' => [],
        'body' => null
    ];  

        } catch (Exception $e) {
            throw $e;
        }

    }


    // Cette fonction va retourner une liste de produit ou une liste vide
    public static function getParts(): array
    {

        // Utilisation de paramètre nommés 
        // car certains paramètres sont optionnels et ont une valeur par défaut

        $response = API::loginAndRequest(
            method: HTTP_METHOD_GET,
            route: API_DOMAIN . ROUTE_PARTS
        );

        [$status, $headers, $data] = array_values($response);

        if ($status === HTTP_STATUS_OK && $headers[HTTP_HEADER_CONTENT_TYPE] === CONTENT_TYPE_APPLICATION_JSON) {

            return $data;

        }

        // Dans les cas d'erreurs on va retourner un tableau vide
        // pour que la fonction qui appelle la fonction ne soit pas affectée
        return [];

    }
    public static function getBuilds(): array
    {

        // Utilisation de paramètre nommés 
        // car certains paramètres sont optionnels et ont une valeur par défaut

        $response = API::loginAndRequest(
            method: HTTP_METHOD_GET,
            route: API_DOMAIN . ROUTE_BUILDS
        );

        [$status, $headers, $data] = array_values($response);

        if ($status === HTTP_STATUS_OK && $headers[HTTP_HEADER_CONTENT_TYPE] === CONTENT_TYPE_APPLICATION_JSON) {

            return $data;

        }

        // Dans les cas d'erreurs on va retourner un tableau vide
        // pour que la fonction qui appelle la fonction ne soit pas affectée
        return [];

    }
     public static function getPart($idPart): array
    {

        // Utilisation de paramètre nommés 
        // car certains paramètres sont optionnels et ont une valeur par défaut

        $response = API::loginAndRequest(
            method: HTTP_METHOD_GET,
            route: API_DOMAIN . ROUTE_PARTS . '/' .$idPart
        );

        [$status, $headers, $data] = array_values($response);

        if ($status === HTTP_STATUS_OK && $headers[HTTP_HEADER_CONTENT_TYPE] === CONTENT_TYPE_APPLICATION_JSON) {

            return $data;

        }

        // Dans les cas d'erreurs on va retourner un tableau vide
        // pour que la fonction qui appelle la fonction ne soit pas affectée
        return [];

    }
    public static function getBuild($idBuild): array
    {

        // Utilisation de paramètre nommés 
        // car certains paramètres sont optionnels et ont une valeur par défaut

        $response = API::loginAndRequest(
            method: HTTP_METHOD_GET,
            route: API_DOMAIN . ROUTE_BUILDS . '/' .$idBuild
        );

        [$status, $headers, $data] = array_values($response);

        if ($status === HTTP_STATUS_OK && $headers[HTTP_HEADER_CONTENT_TYPE] === CONTENT_TYPE_APPLICATION_JSON) {

            return $data;

        }

        // Dans les cas d'erreurs on va retourner un tableau vide
        // pour que la fonction qui appelle la fonction ne soit pas affectée
        return [];

    }
    
    public static function testPut($idPart, $data) {

        $response = API::loginAndRequest(
            method: 'PUT',
            route: API_DOMAIN . ROUTE_PARTS . '/' .$idPart,
            data: $data
        );

        [$status, $headers, $data] = array_values($response);

        // pre($status);
        // pre($headers);
        // pre($data);
       
        return $status === 204;

    }

    public static function testPatch($idPart, $data) {

        $response = API::loginAndRequest(
            method: 'PATCH',
            route: API_DOMAIN . ROUTE_PARTS . '/' .$idPart,
            data: $data
        );

        [$status, $headers, $data] = array_values($response);

        // pre($status);
        // pre($headers);
        // pre($data);
       
        return $status === 204;

    }

    public static function testDelete($idBuild) {

        $response = API::loginAndRequest(
            method: 'DELETE',
            route: API_DOMAIN . ROUTE_BUILDS . '/' .$idBuild
        );

        [$status, $headers, $data] = array_values($response);

        // pre($status);
        // pre($headers);
        // pre($data);
       
        return $status === 204;

    }
    

}