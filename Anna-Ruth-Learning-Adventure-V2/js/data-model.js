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
          image: { src: "./images/animals/lion-group-placeholder.png", alt: "A group of lions" },
          choices: ["2", "3", "4"],
          correctChoice: "3",
        },
      ],
    },
    {
      id: "animal-id",
      title: "Phase 2: Animal Identification",
      subtitle: "Pick the right animal",
      activities: [
        {
          id: "id-crow-parakeet-1",
          prompt: "Which animal is the crow?",
          image: { src: "./images/animals/crow-placeholder.png", alt: "Crow photo placeholder" },
          choices: ["Crow", "Parakeet"],
          correctChoice: "Crow",
        },
      ],
    },
    {
      id: "animal-sounds",
      title: "Phase 3: Animal Sounds",
      subtitle: "Play the sound and choose",
      activities: [
        {
          id: "sound-lion-1",
          prompt: "Press the sound button. Which animal is making this sound?",
          audio: { src: "./audio/animals/lion-roar-placeholder.mp3", label: "Lion roar" },
          choices: ["Lion", "Cow"],
          correctChoice: "Lion",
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
          image: { src: "./images/vehicles/bulldozer-yellow-placeholder.png", alt: "Bulldozer image" },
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
          image: { src: "./images/vehicles/school-bus-placeholder.png", alt: "School bus image" },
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
          image: { src: "./images/animals/rattlesnake-placeholder.png", alt: "Rattlesnake image" },
          choices: ["Stay back and tell a grown-up", "Try to touch it"],
          correctChoice: "Stay back and tell a grown-up",
          cautionTone: true,
        },
      ],
    },
  ],
};

async function loadFromJson() {
  const response = await fetch("./data/game-content.json", { cache: "no-cache" });
  if (!response.ok) {
    throw new Error(`Could not load content JSON (${response.status})`);
  }
  return response.json();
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
