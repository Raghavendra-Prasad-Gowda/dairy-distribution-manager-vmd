@api @access @accountant @superadmin
Feature: Accountant role
  An accountant works in the salesman side of the admin tier (dispatch, collections, reports, bills) but has no
  Dairy module, and may not see Profit & Loss or edit products, prices, categories, routes or brand settings. Every refusal happens before validation,
  so the bodies below only need to be well-formed. The run-scoped accountant needs a superadmin session.

  Scenario: A superadmin can create an accountant, who signs in with the accountant role
    Given the scenario works with an identifier "name"
    When superadmin calls "POST /api/v1/admin-users" with:
      """
      { "username": "e2e-${name}", "password": "secret123", "role": "accountant" }
      """
    Then the response status is 201
    And I remember the response data as "user"
    And afterwards superadmin cleans up with "DELETE /api/v1/admin-users/${user.id}"
    And the JSON field "data.role" equals "accountant"
    And the JSON field "data.passwordHash" is absent

  Scenario Outline: An accountant can still read what the admin tier reads
    When accountant calls "<request>"
    Then the response status is 200

    Examples:
      | request |
      | GET /api/v1/brands |
      | GET /api/v1/products |
      | GET /api/v1/categories |
      | GET /api/v1/routes |
      | GET /api/v1/salespeople |
      | GET /api/v1/bills |
      | GET /api/v1/reports/outstanding |
      | GET /api/v1/stock-receipts/availability?date=2026-04-30 |
      | GET /api/v1/products/salesperson-global |

  Scenario Outline: An accountant cannot open Profit & Loss or read-protected admin-only areas
    When accountant calls "<request>"
    Then the response status is 403

    Examples:
      | request |
      | GET /api/v1/reports/profit-loss?from=2026-04-01&to=2026-04-30 |
      | GET /api/v1/admin-users |
      | GET /api/v1/dairy-balance?date=2026-04-30 |
      | GET /api/v1/dairy-balance/1 |
      | GET /api/v1/dairy-balance/route-breakdown?brandId=1&from=2026-04-01&to=2026-04-30 |
      | DELETE /api/v1/dairy-deposit-topups/1 |
      | GET /api/v1/dairy-payments |
      | DELETE /api/v1/dairy-payments/1 |
      | GET /api/v1/dairy-payments/lock?brandId=1&date=2026-04-30 |
      | GET /api/v1/stock-receipts?date=2026-04-30 |
      | GET /api/v1/stock-receipts/lock?brandId=1&date=2026-04-30 |
      | GET /api/v1/reports/dairy-statement?brandId=1&from=2026-04-01&to=2026-04-30 |
      | GET /api/v1/reports/stock-summary?date=2026-04-30 |
      | GET /api/v1/reports/deposit-summary?brandId=1&from=2026-04-01&to=2026-04-30 |
      | DELETE /api/v1/products/1 |
      | DELETE /api/v1/products/1/salesperson-prices |
      | DELETE /api/v1/categories/1 |
      | DELETE /api/v1/routes/1 |
      | DELETE /api/v1/salespeople/1 |
      | POST /api/v1/salespeople/1/prices/copy-from/2?brandId=1 |

  Scenario Outline: A superadmin still opens the Dairy Reports the accountant is refused
    Given a throwaway brand "brand"
    When superadmin calls "<request>"
    Then the response status is 200

    Examples:
      | request |
      | GET /api/v1/reports/dairy-statement?brandId=${brand.id}&from=${today-1}&to=${today} |
      | GET /api/v1/reports/stock-summary?date=${today} |
      | GET /api/v1/reports/deposit-summary?brandId=${brand.id}&from=${today-1}&to=${today} |

  Scenario Outline: An accountant cannot edit products, prices or dairy setup
    When accountant calls "<request>" with:
      """
      <body>
      """
    Then the response status is 403

    Examples:
      | request | body |
      | POST /api/v1/pin/verify-pl | {"pin": "123456"} |
      | POST /api/v1/stock-receipts/bulk | {"brandId": 1, "items": []} |
      | POST /api/v1/stock-receipts/submit | {"brandId": 1} |
      | POST /api/v1/dairy-payments | {"brandId": 1, "amount": 10} |
      | POST /api/v1/dairy-payments/bulk-topup | {"entries": []} |
      | POST /api/v1/dairy-deposit-topups/bulk | {"entries": []} |
      | PUT /api/v1/stock-receipts/lock | {"brandId": 1, "locked": false} |
      | PUT /api/v1/dairy-payments/1 | {"amount": 10} |
      | PUT /api/v1/dairy-payments/lock | {"brandId": 1} |
      | POST /api/v1/products | {"brandId": 1, "name": "X"} |
      | PUT /api/v1/products/1 | {"name": "X"} |
      | PATCH /api/v1/products/reorder | [{"id": 1, "displayOrder": 1}] |
      | PATCH /api/v1/products/salesperson-global | {"products": []} |
      | POST /api/v1/salespeople/1/prices/bulk | {"brandId": 1, "prices": []} |
      | POST /api/v1/salespeople/bulk-update | {"salespersonIds": [1], "prices": []} |
      | POST /api/v1/salespeople/1/products/bulk | {"products": []} |
      | POST /api/v1/salespeople/products/bulk-update | {"salespersonIds": [1], "products": []} |
      | POST /api/v1/categories | {"brandId": 1, "name": "X"} |
      | PUT /api/v1/categories/1 | {"name": "X"} |
      | PATCH /api/v1/categories/reorder | [{"id": 1, "displayOrder": 1}] |
      | POST /api/v1/routes | {"brandId": 1, "routeNumber": 1} |
      | PUT /api/v1/routes/1 | {"routeNumber": 2} |
      | POST /api/v1/salespeople | {"name": "X", "username": "x", "password": "secret123"} |
      | PUT /api/v1/salespeople/1 | {"isActive": false} |
      | PUT /api/v1/salespeople/reorder | [{"id": 1, "displayOrder": 1}] |
      | PUT /api/v1/brands/1 | {"name": "X"} |
      | PATCH /api/v1/brands/reorder | [{"id": 1, "displayOrder": 1}] |
      | POST /api/v1/brands/1/copy-products | {"sourceBrandId": 2} |
      | POST /api/v1/brands | {"name": "X"} |
      | PUT /api/v1/pin/update | {"newPin": "654321"} |

  Scenario: An admin is unaffected by the accountant restrictions
    When admin calls "GET /api/v1/reports/profit-loss?from=2026-04-01&to=2026-04-30"
    Then the response status is 200
