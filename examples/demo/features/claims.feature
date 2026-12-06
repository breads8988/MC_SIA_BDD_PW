@admin
Feature: Test data created through the API

  Scenario: A claim created in Given is shared with later steps through ctx
    Given a claim for "John Doe" exists
    Then the claim for "John Doe" can be read back
