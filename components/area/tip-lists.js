// Turns the advice object (shape: advice in contracts/report.response.json) into simple lists.
// The keys are the headings in messages/*/advice.json, in the order the screen shows them.
export function tipLists({ swot, chances, risks, next_steps }) {
  return {
    good_points: swot.strengths,
    weak_points: swot.weaknesses,
    chances: [
      ...chances.map(({ title, why, first_step }) => `${title}: ${why} ${first_step}`),
      ...swot.opportunities,
    ],
    risks: [
      ...risks.map(({ risk, how_to_reduce }) => `${risk}: ${how_to_reduce}`),
      ...swot.threats,
    ],
    next_steps,
  };
}
