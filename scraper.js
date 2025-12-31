(function() {
  var config = window.__scraperConfig || {};
  var maxLikes = config.maxLikes || 500;
  var stopUrl = config.stopUrl || '';
  var scrollInterval = config.scrollInterval || 600;
  var scrollStep = config.scrollStep || 1500;
  var maxUnchanged = config.maxUnchanged || 12;

  window.__likeScraper = {
    tweets: [],
    complete: false,
    stoppedReason: null,
    seenUrls: new Set()
  };

  var scraper = window.__likeScraper;
  var previousCount = 0;
  var unchangedCount = 0;

  function extractInteractions(infoString) {
    if (!infoString) return { replies: 0, reposts: 0, likes: 0, bookmarks: 0, views: 0 };
    function extract(keyword) {
      var regex = new RegExp("(\\d+)\\s" + keyword, "i");
      var match = infoString.match(regex);
      return match ? parseInt(match[1], 10) : 0;
    }
    return {
      replies: extract("replies") || extract("reply"),
      reposts: extract("reposts") || extract("repost"),
      likes: extract("likes") || extract("like"),
      bookmarks: extract("bookmarks") || extract("bookmark"),
      views: extract("views") || extract("view")
    };
  }

  function updateTweets() {
    var articles = document.querySelectorAll("article[data-testid='tweet']");
    articles.forEach(function(el) {
      if (scraper.complete) return;

      var linkEl = el.querySelector("a[href*='/status/']");
      var postUrl = linkEl ? linkEl.href : null;
      if (!postUrl) return;
      if (scraper.seenUrls.has(postUrl)) return;
      scraper.seenUrls.add(postUrl);

      if (stopUrl && postUrl === stopUrl) {
        scraper.complete = true;
        scraper.stoppedReason = "Reached previous sync point";
        return;
      }

      if (scraper.tweets.length >= maxLikes) {
        scraper.complete = true;
        scraper.stoppedReason = "Reached max likes limit (" + maxLikes + ")";
        return;
      }

      var timeEl = el.querySelector("time");
      var time = timeEl ? timeEl.getAttribute("datetime") : null;

      var nameEl = el.querySelector("[data-testid='User-Name']");
      var authorName = nameEl ? nameEl.innerText.split("\n")[0] : null;
      var handleEl = el.querySelector("a[href^='/']");
      var handle = handleEl ? handleEl.href.split("/").filter(Boolean).pop() : null;
      var textEl = el.querySelector("[data-testid='tweetText']");
      var tweetText = textEl ? textEl.innerText : null;

      var labels = el.querySelectorAll("[aria-label]");
      var interactionLabel = null;
      for (var i = 0; i < labels.length; i++) {
        var label = labels[i].getAttribute("aria-label");
        if (label && /replies|reposts|likes|bookmarks|views/i.test(label)) {
          interactionLabel = label;
          break;
        }
      }

      scraper.tweets.push({
        authorName: authorName,
        handle: handle,
        tweetText: tweetText,
        time: time,
        postUrl: postUrl,
        interaction: extractInteractions(interactionLabel)
      });
    });
  }

  var observer = new MutationObserver(function() { updateTweets(); });
  observer.observe(document.body, { childList: true, subtree: true });
  setInterval(updateTweets, 250);
  updateTweets();

  var intervalId = setInterval(function() {
    if (scraper.complete) {
      clearInterval(intervalId);
      observer.disconnect();
      console.log("Likes sync complete: " + scraper.tweets.length + " likes. Reason: " + scraper.stoppedReason);
      return;
    }

    window.scrollBy(0, scrollStep);
    var currentCount = scraper.tweets.length;

    if (currentCount === previousCount) {
      unchangedCount++;
      if (unchangedCount >= maxUnchanged) {
        clearInterval(intervalId);
        observer.disconnect();
        scraper.complete = true;
        scraper.stoppedReason = "End of likes (no new content after " + maxUnchanged + " scrolls)";
        console.log("Likes sync complete: " + scraper.tweets.length + " likes");
      }
    } else {
      unchangedCount = 0;
    }
    previousCount = currentCount;
  }, scrollInterval);

  console.log("Likes sync started (max=" + maxLikes + ", stopUrl=" + (stopUrl || "none") + ")");
})();
