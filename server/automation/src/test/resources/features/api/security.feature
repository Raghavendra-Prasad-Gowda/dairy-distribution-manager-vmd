@api @security
Feature: Transport and token hardening
  Forged or unsigned tokens are refused, browsers are told to be careful with responses, and error
  responses never reveal how the server is built.

  Scenario Outline: Tokens that were not signed with the server's key are refused
    When a caller with <kind> token for role <role> calls "GET /api/v1/routes"
    Then the response status is 401

    Examples:
      | kind             | role       |
      | an-unsigned      | admin      |
      | an-unsigned      | superadmin |
      | a-wrongly-signed | admin      |
      | a-wrongly-signed | superadmin |
      | a-not-yet-valid  | admin      |

  Scenario: A forged superadmin token cannot reach superadmin endpoints
    When a caller with a-wrongly-signed token for role superadmin calls "GET /api/v1/admin-users"
    Then the response status is 401

  Scenario: Responses carry the standard browser protections
    When anonymous calls "GET /health"
    Then the response status is 200
    And the response header "X-Content-Type-Options" equals "nosniff"
    And the response header "Strict-Transport-Security" is present
    And the response header "X-Frame-Options" is present
    And the response header "X-Powered-By" is absent

  Scenario: API responses report the rate limit that applies
    When admin calls "GET /api/v1/routes"
    Then the response status is 200
    And the response header "RateLimit-Limit" is present
    And the response header "RateLimit-Remaining" is present

  Scenario: Refusals do not reveal server internals
    When admin calls "GET /api/v1/routes/2147483647"
    Then the response does not leak internals
    When admin calls "PUT /api/v1/routes/abc" with:
      """
      { "routeNumber": "E2E-x" }
      """
    Then the response status is 400
    And the response does not leak internals
    And the JSON field "stack" is absent
    When anonymous calls "GET /api/v1/routes"
    Then the response does not leak internals

  Scenario: A record that disappeared or never existed is reported as not found, with a code
    When superadmin calls "PUT /api/v1/brands/2147483647" with:
      """
      { "depositEnabled": true }
      """
    Then the response status is 404
    And the error code is "NOT_FOUND"
    And the response does not leak internals

  Scenario: A value that already exists is reported as a duplicate, with a code and no database wording
    Given a throwaway admin user "user"
    When superadmin calls "POST /api/v1/admin-users" with:
      """
      { "username": "${user.username}", "password": "secret123" }
      """
    Then the response status is 409
    Given the existing brand "Nandini" as "brand"
    And a throwaway route "route" in brand "brand"
    When admin calls "POST /api/v1/routes" with:
      """
      { "brandId": ${brand.id}, "routeNumber": "${route.routeNumber}" }
      """
    Then the response status is 400
    And the error code is "DUPLICATE"
    And the response does not leak internals

  Scenario Outline: A request body that is not valid JSON is a client error, not a server error
    When admin calls "POST /api/v1/dairy-payments" with:
      """
      <body>
      """
    Then the response status is 400

    Examples:
      | body                |
      | {bad                |
      | not json at all     |

  Scenario: A request body over the 10 KB limit is refused as too large
    When admin calls "POST /api/v1/dairy-payments" with:
      """
      { "brandId": 1, "paymentDate": "2026-04-30", "amount": 5, "notes": "${repeat:11000}" }
      """
    Then the response status is 413

  Scenario Outline: A date that does not exist on the calendar is refused
    Given a throwaway brand "brand"
    And a salesperson with a clean ledger "sp"
    When admin calls "POST /api/v1/dairy-payments" with:
      """
      { "brandId": ${brand.id}, "paymentDate": "<date>", "amount": 5 }
      """
    Then the response status is 400
    When admin calls "POST /api/v1/salesperson-payments" with:
      """
      { "salespersonId": ${sp.id}, "paymentDate": "<date>", "amount": 5 }
      """
    Then the response status is 400

    Examples:
      | date       |
      | 2026-02-30 |
      | 2026-13-45 |
      | 2026-00-10 |

  Scenario Outline: An id with trailing characters is refused instead of being read as its leading digits
    A mistyped id must never change or delete a different record. A huge id keeps the check harmless.

    When admin calls "<method> /api/v1/<resource>/2147483647<suffix>"
    Then the response status is 400

    Examples:
      | method | resource  | suffix |
      | DELETE | routes    | abc    |
      | DELETE | routes    | .5     |
      | DELETE | dispatches| abc    |
      | DELETE | dairy-payments | abc |

  Scenario Outline: A date in the query string that is not on the calendar is refused
    When admin calls "GET /api/v1/<path>"
    Then the response status is 400

    Examples:
      | path                                                         |
      | stock-receipts?date=2026-02-30                                |
      | stock-receipts/availability?date=30-01-2026                   |
      | dairy-balance?date=2026-13-01                                 |
      | dairy-balance/route-breakdown?brandId=1&from=2026-02-30&to=2026-03-01 |
      | dairy-payments?from=2026-02-30                                |
      | dispatches?date=yesterday                                     |
      | dispatches/summary?date=2026-02-30                            |
      | salesperson-balance?date=2026-02-30                           |
      | salesperson-payments?to=2026-02-30                            |
      | bills/preview?salespersonId=1&from=2026-02-30&to=2026-03-01   |
      | reports/daily-dispatch?date=2026-02-30                        |
      | reports/dairy-statement?brandId=1&from=2026-02-30&to=2026-03-01 |
      | reports/salesperson-statement?salespersonId=1&from=2026-01-01&to=nope |
      | reports/stock-summary?date=2026-02-30                         |
      | reports/deposit-summary?brandId=1&from=nope&to=2026-03-01     |
      | reports/profit-loss?from=2026-01-01&to=2026-02-30             |
