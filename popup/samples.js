const SAMPLE_TEXTS = {
  human: `Hey everyone! So yesterday I was debugging this weird memory leak in our WebSocket service and honestly, it took me like 4 hours to realize I had simply forgotten to unsubscribe from the heartbeat listener. Classic rookie mistake, right? Anyway, after drinking two cups of cold coffee and swearing at my terminal, everything clicked into place. The fix was literally two lines of code in the cleanup hook. I'm writing this quick post so nobody else loses their entire afternoon over something this silly! Don't repeat my mistakes.`,

  mixed: `When we redesigned our core dashboard last quarter, our biggest headache was keeping complex state synchronized across tabs. I've spent the better part of three weeks profiling re-renders, and honestly, raw Redux wasn't cutting it anymore. We decided to try hierarchical statecharts instead.

First and foremost, let us delve into the architectural foundations of statecharts. It is important to note that state synchronization plays a pivotal role in ensuring deterministic user flows. By eliminating impossible states, developers can harness the power of explicit transitions.

Furthermore, integrating state machines with reactive streams offers a structured mechanism for handling asynchronous side effects. The approach allows engineering teams to unlock new possibilities when orchestrating multi-step authentication workflows.

So if your app is drowning in boolean flags like isLoading and isError, give statecharts a shot. It took us a few days to get used to the syntax, but it completely eliminated our stale UI bugs.`,

  robot: `In today's fast-paced digital landscape, artificial intelligence plays a pivotal role in reshaping traditional enterprise workflows. It is important to note that machine learning stands as a testament to technological innovation, offering a plethora of multifaceted solutions across diverse sectors.
Furthermore, forward-thinking organizations must delve into cutting-edge paradigms to foster sustainable innovation and operational excellence. Harnessing the power of automated intelligence unlocks unprecedented opportunities — creating a rich tapestry of data-driven capabilities.
Additionally, modern enterprises are poised to revolutionize customer engagement by adopting holistic generative frameworks. Firstly, accelerating deployment cycles through automated pipelines; secondly, enhancing predictive telemetry; thirdly, fostering cross-functional synergy.
In conclusion, navigating the complexities of the modern technological era requires an unwavering commitment to continuous advancement. Embracing this revolutionary journey is of paramount importance for long-term strategic success.`,
};
