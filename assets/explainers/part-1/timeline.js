window.NN_TIMELINE = {
  "title": "Part 1: Neural Networks & ReLU",
  "subtitle": "AI & LLM Journey (Option B: Bottom-Up Foundations)",
  "duration": "2:33",
  "totalSec": 153.09,
  "beats": [
    {
      "id": "nn-0",
      "label": "1. What is a Neuron?",
      "caption": "Part 1 of 5: A neuron takes numbers, scores them, and outputs a decision. Real AI and LLMs stack millions of them.",
      "say": "Welcome to Part One of our AI and LLM journey. Every modern AI model is built from tiny units called neurons. A neuron takes numbers as input, scores them, and outputs a decision. Neural networks power image recognition, delivery estimates, and LLMs like ChatGPT and Gemini. Let us build one from scratch using a QuickBite delivery example.",
      "start": 0.15,
      "end": 20.35
    },
    {
      "id": "nn-1",
      "label": "2. QuickBite Clues",
      "caption": "Two inputs enter one neuron: delivery distance (4 km) and kitchen prep time (15 min).",
      "say": "Suppose QuickBite wants to predict how long a food delivery will take. We give our neuron two simple clues from the order. First, the delivery distance is four kilometers. Second, the kitchen prep time is fifteen minutes. How does one neuron turn those two clues into a minute estimate?",
      "start": 20.73,
      "end": 36.09
    },
    {
      "id": "nn-2",
      "label": "3. Weights & Bias",
      "caption": "(4 km × weight 3) + (15 min × weight 1) + bias 5 = 12 + 15 + 5 = 32 minutes.",
      "say": "A neuron multiplies each input by a weight, adds them, and adds a bias. Weight tells the neuron how much each clue matters. Here, distance gets weight three, so four times three equals twelve minutes. Prep time gets weight one, giving fifteen minutes. Add a five minute bias for parking, and the neuron predicts thirty two minutes.",
      "start": 36.47,
      "end": 55.15
    },
    {
      "id": "nn-diff",
      "label": "4. vs Linear Regression",
      "caption": "1 linear neuron = Linear Regression. Neural Networks add ReLU bends + stacked hidden layers for curves, images, audio & text.",
      "say": "Wait a second. Isn't that formula just Linear Regression from Module Three? Yes, great catch! One neuron without an activation switch is literally Linear Regression. For a tiny table like distance and prep time, Linear Regression already works great. A Neural Network becomes different when we add two things. First, a ReLU bend for curved rules. Second, stacked hidden layers that learn patterns in images, audio, and text.",
      "start": 55.53,
      "end": 82.4
    },
    {
      "id": "nn-3",
      "label": "5. Why Lines Fail",
      "caption": "Without a nonlinear switch, 50 stacked layers still collapse into one straight line.",
      "say": "On its own, multiplying and adding only draws a flat straight line. Real world data is rarely a straight line. Imagine separating buyers inside a curved zone from non buyers outside. Even if you stack fifty linear layers, they still collapse into one straight line. We need a bend.",
      "start": 82.78,
      "end": 99.1
    },
    {
      "id": "nn-4",
      "label": "6. ReLU Switch",
      "caption": "ReLU(x) = max(0, x): negative numbers become 0, positive numbers stay unchanged.",
      "say": "That bend comes from an activation function called ReLU. ReLU follows one tiny rule: turn negative numbers into zero, keep positive numbers unchanged. Minus five becomes zero. Plus three stays three. Like a thermostat switching on past a threshold, that sharp kink lets neurons bend around curves.",
      "start": 99.48,
      "end": 117.6
    },
    {
      "id": "nn-5",
      "label": "7. Stacking Layers",
      "caption": "Hidden ReLU neurons specialize (Far?, Busy?, Rain?) and combine into a final prediction.",
      "say": "Now we connect multiple ReLU neurons into layers. One hidden neuron watches for long distance. Another watches for a busy kitchen. A third watches for rainy traffic. Combining their bent signals lets the network learn complex patterns that one neuron could never fit.",
      "start": 117.98,
      "end": 132.74
    },
    {
      "id": "nn-6",
      "label": "8. Parameters & Next",
      "caption": "Every weight & bias is a parameter: 1 neuron = 3, tiny net = 16, 4B LLM = 4 billion of the same pieces.",
      "say": "Every weight and bias inside a network is called a parameter. Our single QuickBite neuron has three parameters: two weights and one bias. Our small layered network has sixteen parameters. A four billion parameter LLM uses the exact same building blocks, just scaled way up. Next in Part Two, we see how computers learn those weights automatically.",
      "start": 133.12,
      "end": 152.64
    }
  ]
};
