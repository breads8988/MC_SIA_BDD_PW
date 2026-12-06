Feature: The session is picked by role tag

  @admin
  Scenario: An admin scenario runs with the admin session
    When I open my account page
    Then I see "Signed in as admin"

  @staff
  Scenario: A staff scenario runs with the staff session
    When I open my account page
    Then I see "Signed in as staff"

  Scenario: A scenario without a role tag runs logged out
    When I open my account page
    Then I see "Not signed in"
