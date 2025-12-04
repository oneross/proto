[13:11:53] Okay. So here's the problem.
[13:11:55] Every time our team needs
[13:12:00] to make a quick decision, like where to go for lunch,
[13:12:04] or which design option to pick, we end up in this endless Slack thread.
[13:12:04] It's chaos.
[13:12:09] What I want is a super simple polling app.
[13:12:12] You create a poll, share link,
[13:12:14] people vote, done. No sign up required.
[13:12:17] The target users are small teams,
[13:12:20] maybe five to 20 people,
[13:12:24] who need to make quick decisions without the overhead of a full survey tool.
[13:12:30] The main flow is someone creates a poll with a question and a few options.
[13:12:30] They get a shareable link.
[13:12:32] Sends it out to the team,
[13:12:34] Everybody votes.
[13:12:36] Results update in real time.
[13:12:41] So what happens when I
[13:12:45] user first opens the app, you should
[13:12:48] see a, create pull button super clean, maybe show some recent
[13:12:52] polls if you've made any before, results
[13:12:53] should show as a simple bar chart.
[13:12:58] Each option with a, bar showing percentage.
[13:13:02] Update live as votes come in. Show total vote count two.
[13:13:06] Three screens.
[13:13:12] Total, I think. Create poll, vote on poll, and view results.
[13:13:13] That's it. Let's keep it minimal.
[13:13:20] I don't know. For the create screen, just
[13:13:22] a text field for the question, then add options one by one.
[13:13:27] Actually, show it as, a new poll
[13:13:29] take out the prefilled options.
[13:13:35] Oh, and it needs to work,
[13:13:38] great from phones, on mobile. Most people will vote from their phones.
[13:13:47] Yeah. So for the what is the question screen,
[13:13:52] let's show it not prefilled. Let's show what it would look
[13:13:56] like. No. That's fine, actually. Keep it keep it as it is.
[13:14:02] So far, that looks okay.
[13:14:07] I don't like
[13:14:08] there we go.
[13:14:14] I don't like,
[13:14:17] the color scheme on the results page.
[13:14:19] But we'll fix that in final build maybe.
[13:14:24] Take the icons off of
[13:14:25] the titles at the top of each page.
[13:14:27] I'd like it to be a little cleaner.
[13:14:54] Okay. You know what?
[13:14:55] With
[13:14:58] that input, I think we're ready.
[13:14:59] Let's go ahead and build it.
[13:15:46] Let's go ahead and build it.
[13:15:54] Well and, of course,
[13:15:57] demo Idus, but I don't have time to
[13:16:00] wait.
[13:16:04] Or troubleshoot the loop. I've had it build successfully.
[13:16:06] Several times.
[13:16:12] And auto detect or auto respond to, the build command.
[13:16:14] There is available
[13:16:17] manual
[13:16:18] mode detection.
[13:16:22] In general, we go to it from start. We're just listening.
[13:16:23] Once it has enough details, it
[13:16:24] it
[13:16:26] displays the spec.
[13:16:29] Once the spec is complete enough, it'll display a wireframe.
[13:16:35] Once, triggered, it will,
[13:16:35] create the demo
[13:16:37] then you can ship.
[13:16:41] The spec is scrollable,
[13:16:46] but will auto scroll, whenever you're not reacting interacting with it.
[13:16:52] And the app that's being built here, the guest app for lack of a better phrase,
[13:16:57] is actually a fully functional, TypeScript invite app.
[13:17:02] I don't know that it would be production ready necessarily, but it is a standalone app
[13:17:06] that's physically, being built in the background.
[13:17:57] Okay. So the
[13:18:14] is a more full demo of the whole life cycle.
[13:18:18] A more full demo of the whole life cycle. It should be moved to the docs page
[13:18:23] but would also love if it is at least linked to, if not,
[13:18:24] embedded
[13:18:25] as playable
[13:18:30] in the, read me.md. When it's rendered on GitHub.
[13:18:34] Do look at the new
[13:18:36] video
[13:18:39] and extract screens
[13:18:45] from all of the phases, including, just
[13:18:48] spec before wireframe, the very beginning when you don't even have a spec yet.
[13:18:51] And include those in the read me in the appropriate order.
[13:22:49] I'm not sure how to use git
[13:22:51] LFS.
[13:22:56] Is there any way that you can maybe just
[13:22:57] downsize the video
[13:23:04] It can have a lower frame rate. It could be lower resolution. Get it
[13:23:09] to so either get it to within recommended file size
[13:23:11] or if there's a way to seamlessly use get
[13:23:13] large file system
[13:23:16] I don't want you to put it on YouTube, though.
[13:26:11] Okay.
[13:26:13] Let's
[13:26:18] make sure all files except for
[13:26:22] my m file, of course, are added.
[13:26:27] And make a commit with a really good thorough commit message and then pushed origin.
