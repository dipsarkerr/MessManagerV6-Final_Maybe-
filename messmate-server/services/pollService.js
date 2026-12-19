// services/pollService.js
// Poll results and closing polls.

const { Poll } = require("../models");
const { notifyAllMembers } = require("./notify");

// ---------- Results ----------

// Counts the votes. Result: { counts: [3, 1], total: 4, winners: ["Kacchi Biryani"] }
function getResults(poll) {
  const counts = poll.options.map(
    (option, index) => poll.votes.filter((vote) => vote.optionIndex === index).length
  );
  const highest = Math.max(...counts);
  const winners = poll.options
    .filter((option, index) => highest > 0 && counts[index] === highest)
    .map((option) => option.text);
  return { counts, total: poll.votes.length, winners };
}

function resultMessage(poll) {
  const { winners } = getResults(poll);
  if (winners.length === 0) return `${poll.title}: no votes were cast.`;
  if (winners.length === 1) return `${poll.title}: ${winners[0]} won.`;
  return `${poll.title}: tie between ${winners.join(", ")}.`;
}

// ---------- Closing ----------

// Closes an open poll and tells everyone the result.
// The "status: open" filter means only one request can close it, so nobody is notified twice.
async function closePoll(pollId, closedEarly) {
  const poll = await Poll.findOneAndUpdate(
    { _id: pollId, status: "open" },
    { status: "closed", closedEarly },
    { returnDocument: "after" }
  );
  if (!poll) return null;
  await notifyAllMembers(poll.mess, {
    type: "Poll", title: "Weekend poll results", message: resultMessage(poll),
  });
  return poll;
}

// Open polls close automatically when their deadline has passed
async function closeExpiredPolls(messId) {
  const expired = await Poll.find({ mess: messId, status: "open", deadline: { $lte: new Date() } });
  for (const poll of expired) await closePoll(poll._id, false);
}

module.exports = { getResults, closePoll, closeExpiredPolls };
