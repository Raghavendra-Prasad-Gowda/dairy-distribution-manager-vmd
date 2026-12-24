package com.vmd.automation.core;

import static io.restassured.RestAssured.given;

import com.vmd.automation.config.TestConfig;
import io.restassured.config.HttpClientConfig;
import io.restassured.config.RestAssuredConfig;
import io.restassured.http.ContentType;
import io.restassured.response.Response;
import io.restassured.specification.RequestSpecification;
import java.net.SocketTimeoutException;

/**
 * The single place a request specification is built. Every client, fixture and step goes through
 * here, so base URL, timeouts, JSON headers, retry and exchange logging are configured exactly once.
 */
public final class ApiClient {

    private ApiClient() {}

    static RestAssuredConfig restAssuredConfig() {
        return RestAssuredConfig.config()
                .httpClient(HttpClientConfig.httpClientConfig()
                        .setParam("http.connection.timeout", TestConfig.connectTimeoutMs())
                        .setParam("http.socket.timeout", TestConfig.readTimeoutMs()));
    }

    /** JSON request with no credentials. */
    public static RequestSpecification anonymous() {
        return given()
                .config(restAssuredConfig())
                .baseUri(TestConfig.apiBaseUrl())
                .contentType(ContentType.JSON)
                .accept(ContentType.JSON)
                .filter(new ExchangeLog())          // outermost: records the final answer
                .filter(new RateLimitRetryFilter());
    }

    /**
     * DELETE used to remove test data, sent once more if no answer arrives: a request lost on the way to the
     * server would otherwise fail the whole run. Safe because callers accept 404 (the first one got through).
     * Only for cleanup: a scenario's own writes are never repeated.
     */
    public static Response deleteForCleanup(String token, String path) {
        try {
            return withToken(token).delete(path);
        } catch (Exception e) { // RestAssured throws the checked SocketTimeoutException undeclared
            if (!(e instanceof SocketTimeoutException)) throw e;
            return withToken(token).delete(path);
        }
    }

    /** JSON request carrying a bearer token. */
    public static RequestSpecification withToken(String token) {
        return anonymous().header("Authorization", "Bearer " + token);
    }
}
