@api @accountant @access @superadmin
Feature: Lock on dairy payments
  The Dairy module is closed to the accountant, so every payment and lock call is refused to them. Admins still
  lock and unlock a brand's payments of a date.

  Background:
    Given a throwaway brand "brand"

  Scenario Outline: Only an admin can lock or unlock payments
    When <role> calls "PUT /api/v1/dairy-payments/lock" with:
      """
      { "brandId": ${brand.id}, "date": "${today}", "locked": false }
      """
    Then the response status is 403

    Examples:
      | role       |
      | accountant |
      | dispatcher |
      | salesman   |

  Scenario Outline: A bad lock request is refused
    When admin calls "PUT /api/v1/dairy-payments/lock" with:
      """
      <body>
      """
    Then the response status is 400

    Examples:
      | body |
      | { "date": "${today}", "locked": false } |
      | { "brandId": ${brand.id}, "date": "today", "locked": false } |
      | { "brandId": ${brand.id}, "date": "${today}", "locked": "no" } |
      | { "brandId": ${brand.id}, "date": "${today+1}", "locked": false } |

  Scenario Outline: A bad lock query is refused
    When admin calls "GET /api/v1/dairy-payments/lock?<query>"
    Then the response status is 400

    Examples:
      | query                       |
      | brandId=${brand.id}         |
      | brandId=abc&date=${today}   |

  Scenario: An unlisted date is locked when past and open today
    When admin calls "GET /api/v1/dairy-payments/lock?brandId=${brand.id}&date=${today-1}"
    Then the JSON field "data.locked" equals "true"
    When admin calls "GET /api/v1/dairy-payments/lock?brandId=${brand.id}&date=${today}"
    Then the JSON field "data.locked" equals "false"

  Scenario Outline: A payment without a date is refused
    When admin calls "POST /api/v1/dairy-payments" with:
      """
      <body>
      """
    Then the response status is 400

    Examples:
      | body |
      | { "brandId": ${brand.id}, "amount": 30, "paymentMode": "Cash" } |
      | { "brandId": ${brand.id}, "paymentDate": "", "amount": 30, "paymentMode": "Cash" } |
