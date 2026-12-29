// Paired with the reviewed sample options. Keep the full correct explanation
// available when a choice has no specific coaching note.
const coaching: Record<string, Record<string, string>> = {
  "life.cells.e.002": {
    Nucleus:
      "The nucleus holds DNA. The membrane controls what crosses the cell’s boundary.",
    "Cell wall":
      "The wall supports the cell. The membrane controls what passes through.",
    Ribosome:
      "Ribosomes make proteins. The membrane controls what enters and leaves.",
  },
  "life.cells.e.003": {
    Nucleus:
      "The nucleus stores DNA. Chlorophyll inside chloroplasts absorbs light.",
    "Cell wall":
      "The wall gives support. Chlorophyll in chloroplasts captures light.",
    Mitochondrion:
      "Mitochondria help release energy from food. Chloroplasts capture light.",
  },
  "life.cells.e.006": {
    Mitochondrion:
      "Mitochondria help release energy from food. The vacuole stores water.",
    Nucleus:
      "The nucleus holds DNA. Water in the vacuole helps keep a plant cell firm.",
    Ribosome: "Ribosomes build proteins. The central vacuole holds water.",
  },
  "chemistry.atoms.e.002": {
    "Whole nucleus":
      "The nucleus contains positive protons and neutral neutrons. Electrons carry negative charge.",
    Proton:
      "A proton has positive charge. An electron has an equal negative charge.",
    Neutron: "A neutron has no net charge. An electron has negative charge.",
  },
  "chemistry.atoms.e.003": {
    "All nuclear particles":
      "Counting protons and neutrons gives mass number. Atomic number counts protons alone.",
    "Electron shells":
      "Shells describe electron energy levels. The number of protons identifies the element.",
    "Neutrons only":
      "Two atoms of the same element can have different neutron counts. Their proton count stays the same.",
  },
  "physics.forces.e.002": {
    Volume:
      "Volume measures space. Mass times acceleration gives net force in newtons.",
    "Average speed":
      "Divide distance by time for average speed. Multiply mass by acceleration for net force.",
    "Travel time":
      "Travel time is measured in seconds. Mass times acceleration gives net force in newtons.",
  },
  "physics.forces.e.003": {
    "The heavier one exerts all the force":
      "Even objects of different masses push equally hard on each other, in opposite directions.",
    "Same-direction forces only":
      "Your hand pushes the wall away. The wall pushes your hand back with equal force.",
    "Only the person exerts a force":
      "Feel the pressure against your hand? The wall pushes back with an equal force.",
  },
  "physics.forces.e.006": {
    "Only air buoyancy":
      "Buoyancy comes from a fluid. Friction between touching surfaces opposes sliding.",
    "Nuclear force":
      "Nuclear forces act inside nuclei. Friction opposes sliding at the two surfaces.",
    "Only gravity":
      "Gravity pulls toward Earth. Friction acts along the surfaces to oppose sliding.",
  },
  "earth.solar.e.002": {
    "Clouds permanently shaping it":
      "Clouds can briefly hide the Moon. Its phases depend on how much of its sunlit half we see.",
    "Earth’s shadow each night":
      "Earth’s shadow causes a lunar eclipse. During ordinary phases we see different amounts of the Moon’s sunlit half.",
    "The Moon making its own light":
      "Moonlight is reflected sunlight. As the Moon orbits Earth, our view of its lit half changes.",
  },
  "earth.solar.e.006": {
    "Changing star size":
      "The Sun stays about the same size. Earth turns, carrying us into sunlight and then into darkness.",
    "Earth’s revolution alone":
      "One trip around the Sun takes a year. Earth turns on its axis once each day.",
    "Moon’s rotation only":
      "The Moon spins on its own axis. Daylight here depends on which side of Earth faces the Sun.",
  },
};
export function explainPreview(
  id: string,
  choice: string,
  explanation: string,
) {
  if (id === "earth.solar.e.003")
    return "Only the Moon is Earth’s natural satellite. Satellites launched by people are artificial.";
  if (id === "chemistry.atoms.e.006")
    return "Include the elements scientists have made in laboratories. The periodic table currently runs from hydrogen (1) to oganesson (118).";
  return coaching[id]?.[choice] ?? explanation;
}
