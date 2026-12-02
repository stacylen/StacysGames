const fallbackModel = {
  title: "Anna Ruth's Big Learning Adventure",
  narrator: {
    intro: "Welcome back, superstar explorer! Pick a learning adventure!",
    successLines: [
      "You did it! Star power activated!",
      "Amazing job! Let's dance like happy penguins!",
      "Woo-hoo! You found it! Adventure points!",
    ],
    retryLines: [
      "Good try, Anna Ruth. Let's look again!",
      "So close! We can do this together!",
      "Nice thinking! Try one more time!",
    ],
  },
  phases: [
    {
      id: "counting",
      title: "Phase 1: Counting",
      subtitle: "Count specific animals",
      activities: [
        {
          id: "count-lions-1",
          prompt: "Anna Ruth, how many lions do you see?",
          countingSet: { imageSrc: "./images/animals/lion-african-tasshu113.jpg", imageAlt: "Lion", count: 3 },
          choices: ["2", "3", "4"],
          correctChoice: "3",
        },
        {
          id: "count-cows-1",
          prompt: "Anna Ruth, how many cows do you see?",
          countingSet: { imageSrc: "./images/animals/cow-orangeaurochs.jpg", imageAlt: "Cow", count: 2 },
          choices: ["1", "2", "3"],
          correctChoice: "2",
        },
        {
          id: "count-elephants-1",
          prompt: "Anna Ruth, how many elephants do you see?",
          countingSet: { imageSrc: "./images/animals/elephant-averain.jpg", imageAlt: "Elephant", count: 4 },
          choices: ["3", "4", "5"],
          correctChoice: "4",
        },
        {
          id: "count-dogs-1",
          prompt: "Anna Ruth, how many dogs do you see?",
          countingSet: { imageSrc: "./images/animals/dog-mcpig.jpg", imageAlt: "Dog", count: 1 },
          choices: ["1", "2", "3"],
          correctChoice: "1",
        },
        {
          id: "count-turkeys-1",
          prompt: "Anna Ruth, how many turkeys do you see?",
          countingSet: { imageSrc: "./images/animals/turkey-lwolfartist.jpg", imageAlt: "Turkey", count: 5 },
          choices: ["3", "4", "5"],
          correctChoice: "5",
        },
      ],
    },
    {
      id: "animal-id",
      title: "Phase 2: Animal Identification",
      subtitle: "Pick the right animal",
      activities: [
        {
          id: "identify-dog-1",
          prompt: "Which animal is the dog?",
          image: { src: "./images/animals/dog-mcpig.jpg", alt: "Dog" },
          choices: ["Dog", "Cat"],
          correctChoice: "Dog",
        },
      ],
    },
    {
      id: "animal-sounds",
      title: "Phase 3: Animal Sounds",
      subtitle: "Play the sound and choose",
      activities: [
        {
          id: "sound-dog-1",
          prompt: "Press the sound button. Which animal is making this sound?",
          audio: { src: "./audio/animals/dog-bark-kwahmah-277058.mp3", label: "Dog bark" },
          choices: ["Dog", "Cat"],
          correctChoice: "Dog",
        },
      ],
    },
    {
      id: "colors",
      title: "Phase 4: Colors",
      subtitle: "Find the color",
      activities: [
        {
          id: "color-yellow-bulldozer-1",
          prompt: "Touch the yellow bulldozer.",
          image: { src: "./images/ui/media-placeholder.svg", alt: "Bulldozer image" },
          choices: ["Yellow Bulldozer", "Blue Bulldozer"],
          correctChoice: "Yellow Bulldozer",
        },
      ],
    },
    {
      id: "vehicles",
      title: "Phase 5: Vehicles & Machines",
      subtitle: "Trucks, buses, bikes, and more",
      activities: [
        {
          id: "vehicle-school-bus-1",
          prompt: "Which one is the school bus?",
          image: { src: "./images/ui/media-placeholder.svg", alt: "School bus image" },
          choices: ["School bus", "Unicycle"],
          correctChoice: "School bus",
        },
      ],
    },
    {
      id: "safety",
      title: "Phase 6: Gentle Safety",
      subtitle: "Stay safe with grown-ups",
      activities: [
        {
          id: "safety-rattlesnake-1",
          prompt: "If you see a rattlesnake, what should you do?",
          image: { src: "./images/animals/rattlesnake-zionnps.jpg", alt: "Rattlesnake" },
          choices: ["Stay back and tell a grown-up", "Try to touch it"],
          correctChoice: "Stay back and tell a grown-up",
          cautionTone: true,
        },
      ],
    },
  ],
};

async function loadFromJson() {
  const candidates = [
    new URL("./data/game-content.json", window.location.href).toString(),
    new URL("./data/game-content.json", document.baseURI).toString(),
    `${window.location.origin}/StacysGames/Anna-Ruth-Learning-Adventure-V2/data/game-content.json`,
  ];

  const errors = [];
  for (const url of candidates) {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) {
        errors.push(`${url} => HTTP ${response.status}`);
        continue;
      }
      return await response.json();
    } catch (error) {
      errors.push(`${url} => ${error.message}`);
    }
  }
  throw new Error(`Could not load content JSON. ${errors.join(" | ")}`);
}

export async function loadGameModel() {
  try {
    const model = await loadFromJson();
    return model;
  } catch (error) {
    console.warn("Using fallback content model:", error);
    return fallbackModel;
  }
}
