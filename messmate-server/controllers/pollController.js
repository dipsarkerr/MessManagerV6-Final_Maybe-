// controllers/pollController.js
// Weekend polls. One vote per member, results hidden until the poll is closed.

const { Poll } = require("../models");
const httpError = require("../utils/httpError");
const { text } = require("../utils/validate");
const { getResults, closePoll, closeExpiredPolls } = require("../services/pollService");
const { notifyAllMembers } = require("../services/notify");

// ---------- Helpers ----------

// draft, active, closed (by the manager, early) or completed (deadline passed)
function pollKind(poll) {
  if (poll.status === "open") return "active";
  if (poll.status === "closed") return poll.closedEarly ? "closed" : "completed";
  return "draft";
}

// What the browser gets. Votes of an open poll are never sent, only the user's own vote.
function pollView(poll, userId) {
  const myVote = poll.votes.find((vote) => vote.user.equals(userId));
  return {
    id: poll._id,
    title: poll.title,
    options: poll.options.map((option) => option.text),
    deadline: poll.deadline,
    kind: pollKind(poll),
    myVote: myVote ? myVote.optionIndex : null,
    results: poll.status === "closed" ? getResults(poll) : null,
  };
}

function announcePoll(poll) {
  return notifyAllMembers(poll.mess, {
    type: "Poll", title: "New weekend poll", message: `Vote now: ${poll.title}.`,
  });
}

// ---------- List ----------

async function getPolls(req, res) {
  await closeExpiredPolls(req.mess._id);
  const filter = { mess: req.mess._id };
  if (!req.isManager) filter.status = { $ne: "draft" }; // drafts are for the manager only
  const polls = await Poll.find(filter).sort("-createdAt");
  res.json(polls.map((poll) => pollView(poll, req.user._id)));
}

// ---------- Vote ----------

async function vote(req, res) {
  const { optionIndex } = req.body;
  const poll = await Poll.findOne({ _id: req.params.id, mess: req.mess._id });
  if (!poll || poll.status === "draft") throw httpError(404, "Poll not found.");
  if (!Number.isInteger(optionIndex) || !poll.options[optionIndex]) {
    throw httpError(400, "Select one option first.");
  }

  // The filter lets a vote in only while the poll is open and before the deadline
  const canVote = { _id: poll._id, status: "open", deadline: { $gt: new Date() } };
  const me = req.user._id;

  // Already voted: change that vote. Otherwise add a new one.
  let saved = await Poll.updateOne(
    { ...canVote, "votes.user": me },
    { $set: { "votes.$.optionIndex": optionIndex } }
  );
  if (saved.matchedCount === 0) {
    saved = await Poll.updateOne(
      { ...canVote, "votes.user": { $ne: me } },
      { $push: { votes: { user: me, optionIndex } } }
    );
  }
  if (saved.matchedCount === 0) throw httpError(400, "Voting is closed for this poll.");
  res.json({ message: "Your vote was saved." });
}

// ---------- Create, publish, close, delete (manager) ----------

async function createPoll(req, res) {
  const title = text(req.body.title);
  const deadline = new Date(text(req.body.deadline));
  const given = Array.isArray(req.body.options) ? req.body.options.map(text) : [];
  const options = [...new Set(given.filter(Boolean))]; // no empty or repeated options
  if (!title) throw httpError(400, "Enter a poll title.");
  if (options.length < 2) throw httpError(400, "Add at least two different meal options.");
  if (!(deadline > new Date())) throw httpError(400, "Choose a voting deadline in the future.");

  const poll = await Poll.create({
    mess: req.mess._id,
    title,
    deadline,
    options: options.map((option) => ({ text: option })),
    status: req.body.publish === true ? "open" : "draft",
    createdBy: req.user._id,
  });
  if (poll.status === "open") await announcePoll(poll);
  res.status(201).json({ message: poll.status === "open" ? "Poll published." : "Poll saved as draft." });
}

async function publishPoll(req, res) {
  const poll = await Poll.findOneAndUpdate(
    { _id: req.params.id, mess: req.mess._id, status: "draft", deadline: { $gt: new Date() } },
    { status: "open" }
  );
  if (!poll) throw httpError(400, "The deadline has passed. Delete this draft and create a new poll.");
  await announcePoll(poll);
  res.json({ message: "Poll published." });
}

async function closePollNow(req, res) {
  await closeExpiredPolls(req.mess._id); // a poll past its deadline is "completed", not "closed early"
  const poll = await Poll.findOne({ _id: req.params.id, mess: req.mess._id });
  if (!poll || !(await closePoll(poll._id, true))) throw httpError(400, "This poll is not open.");
  res.json({ message: "Poll closed. Results are now visible." });
}

async function deletePoll(req, res) {
  // An open poll must be closed first
  const poll = await Poll.findOneAndDelete({
    _id: req.params.id, mess: req.mess._id, status: { $ne: "open" },
  });
  if (!poll) throw httpError(400, "Close the poll before deleting it.");
  res.json({ message: "Poll deleted." });
}

module.exports = { getPolls, vote, createPoll, publishPoll, closePollNow, deletePoll };
