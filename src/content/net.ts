export const net = [
  {
    speaker: "Net control",
    line: "Welcome to the Lakeview practice net. Stations with formal traffic only, please check in now.",
    choices: [
      [
        "Check in as a visitor",
        "They called for formal messages. You have none, so leave the opening clear.",
      ],
      ["Wait for the visitor call", "You kept the traffic window clear."],
      ["Ask for a signal report", "A routine request can wait for your turn."],
    ],
    answer: 1,
  },
  {
    speaker: "Net control",
    line: "Visitors, please give your call sign, first name, and whether you have traffic.",
    choices: [
      [
        "[Call sign], Sam, no traffic.",
        "Short and complete. You followed the requested order.",
      ],
      [
        "CQ, CQ, anyone listening?",
        "CQ is a general call. Net control has already invited you to check in.",
      ],
      [
        "Sam here. How’s everyone doing?",
        "Include your call sign and traffic status. Save conversation for a later invitation.",
      ],
    ],
    answer: 0,
  },
  {
    speaker: "Net control",
    line: "Sam, I missed the last three letters. Please give ELM phonetically.",
    choices: [
      [
        "E, L, M",
        "They asked for phonetic words because the letters were hard to copy.",
      ],
      [
        "Echo, Lima, November",
        "November stands for N. Listen again for the final letter.",
      ],
      ["Echo, Lima, Mike", "Echo, Lima and Mike stand for E, L and M."],
    ],
    answer: 2,
  },
  {
    speaker: "Net control",
    line: "Thanks, Sam. Please stand by. Returning to the list.",
    choices: [
      [
        "Repeat my whole check-in",
        "Your information was copied. Repeating it could interrupt the next station.",
      ],
      [
        "Listen for further instructions",
        "You yielded the channel so the next station could respond.",
      ],
    ],
    answer: 1,
  },
] as const;
