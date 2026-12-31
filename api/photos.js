const crypto = require("crypto");

function send(res, status, data) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, max-age=0");
  return res.status(status).json(data);
}

function ownerIsAuthorized(req) {
  const expected = process.env.OWNER_KEY;
  const supplied = req.headers["x-owner-key"];
  if (!expected || typeof supplied !== "string") return false;

  const expectedBytes = Buffer.from(expected, "utf8");
  const suppliedBytes = Buffer.from(supplied, "utf8");
  if (expectedBytes.length !== suppliedBytes.length) return false;

  return crypto.timingSafeEqual(expectedBytes, suppliedBytes);
}

function githubConfig(requireToken = false) {
  const repo = process.env.GITHUB_REPO || "Kashi828/dil-se";
  const token = process.env.GITHUB_TOKEN;
  const branch = process.env.GITHUB_BRANCH || "main";

  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) {
    throw new Error("GITHUB_REPO must be in owner/repository format.");
  }
  if (requireToken && !token) throw new Error("GITHUB_TOKEN is not configured.");

  return { repo, token, branch };
}

async function githubFetch(url, token, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "dil-se-photo-toggle",
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "GitHub request failed.");
    error.status = response.status;
    throw error;
  }
  return data;
}

async function readSettings(config) {
  const url = `https://api.github.com/repos/${config.repo}/contents/settings.json?ref=${encodeURIComponent(config.branch)}`;
  const file = await githubFetch(url, config.token);
  const raw = Buffer.from(String(file.content || "").replace(/\n/g, ""), "base64").toString("utf8");
  const saved = JSON.parse(raw);

  return {
    sha: file.sha,
    photosEnabled: saved.photosEnabled !== false
  };
}

module.exports = async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const config = githubConfig(false);
      const settings = await readSettings(config);
      return send(res, 200, { photosEnabled: settings.photosEnabled });
    } catch (error) {
      console.error("Photo settings read failed:", error.message);
      return send(res, 500, { error: "Photo settings are temporarily unavailable." });
    }
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return send(res, 405, { error: "Method not allowed." });
  }

  if (!ownerIsAuthorized(req)) {
    return send(res, 401, { error: "Incorrect owner key." });
  }

  const body = typeof req.body === "string"
    ? (() => { try { return JSON.parse(req.body); } catch (_) { return {}; } })()
    : (req.body || {});

  try {
    const config = githubConfig(true);
    const current = await readSettings(config);

    // The admin page uses this authenticated request to verify the owner key.
    if (body.action === "login") {
      return send(res, 200, { photosEnabled: current.photosEnabled });
    }

    if (typeof body.enabled !== "boolean") {
      return send(res, 400, { error: "The enabled value must be true or false." });
    }

    const content = Buffer.from(
      JSON.stringify({ photosEnabled: body.enabled }, null, 2) + "\n",
      "utf8"
    ).toString("base64");

    const url = `https://api.github.com/repos/${config.repo}/contents/settings.json`;
    await githubFetch(url, config.token, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: body.enabled ? "Enable website photos" : "Disable website photos",
        content,
        sha: current.sha,
        branch: config.branch
      })
    });

    return send(res, 200, { photosEnabled: body.enabled });
  } catch (error) {
    console.error("Photo settings update failed:", error.message);
    const status = error.status === 409 || error.status === 422 ? 409 : 500;
    return send(res, status, {
      error: status === 409
        ? "Settings changed at the same time. Reload the admin page and try again."
        : "Could not save the photo setting. Check the Vercel environment variables and GitHub token."
    });
  }
};
