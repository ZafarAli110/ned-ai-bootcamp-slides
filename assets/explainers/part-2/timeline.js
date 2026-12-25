window.GD_TIMELINE = {
  "title": "Part 2: Loss, Gradient Descent & Backprop",
  "subtitle": "AI & LLM Journey (Prerequisite: Part 1: Neurons & ReLU)",
  "duration": "2:14",
  "totalSec": 134.49,
  "beats": [
    {
      "id": "gd-0",
      "label": "1. How AI Learns",
      "caption": "Part 2 of 5 (prereq: Part 1 Neurons & ReLU). AI learns weights using Loss, Gradient Descent, and Backpropagation.",
      "say": "Welcome to Part Two of our AI journey. In Part One, we built a neuron with weights and a bias. Now comes the big question. Who sets those weights in the first place? Training does it automatically using three tools. First is Loss to score mistakes. Second is Gradient Descent to roll downhill. Third is Backpropagation to update every weight.",
      "start": 0.15,
      "end": 22.62
    },
    {
      "id": "gd-1",
      "label": "2. Forward & Error",
      "caption": "Bad initial guess (w1 = 1) predicts 24 min vs actual 32 min. Error = -8 min.",
      "say": "Let us go back to QuickBite. Distance is four kilometers and prep time is fifteen minutes. The real delivery took thirty two minutes. Suppose our neuron starts with a bad guess: weight one equals one. It predicts twenty four minutes. That guess is eight minutes too low.",
      "start": 23,
      "end": 38.05
    },
    {
      "id": "gd-2",
      "label": "3. Measuring Loss",
      "caption": "Squared error Loss: w1 = 1 gives 64, w1 = 2 gives 16, and w1 = 3 gives 0 (perfect!).",
      "say": "Loss turns an error into a single penalty score. We square the error so negatives become positive and big misses hurt more. Minus eight squared gives a loss of sixty four. Try weight two: loss drops to sixteen. Try weight three: loss hits zero.",
      "start": 38.43,
      "end": 54.23
    },
    {
      "id": "gd-3",
      "label": "4. 2D Loss Bowl",
      "caption": "Every weight sits on the U-shaped loss bowl. Training searches for the valley bottom (w1 = 3, Loss = 0).",
      "say": "Plot every weight against its loss on a normal x and y graph. The curve forms a U-shaped bowl. High walls mean big errors. The bottom of the valley sits at weight three, where loss is zero. Training means finding the lowest point in this bowl.",
      "start": 54.61,
      "end": 68.45
    },
    {
      "id": "gd-4",
      "label": "5. Gradient Slope",
      "caption": "Gradient = local slope. Always step opposite the uphill slope to move downhill toward lower loss.",
      "say": "A model cannot see the whole bowl at once. So it feels the slope right under its feet. That slope is called the gradient. At weight one, the ground tilts downhill to the right. So we increase weight one. At weight five, downhill points left, so we decrease it.",
      "start": 68.83,
      "end": 83.36
    },
    {
      "id": "gd-5",
      "label": "6. Learning Rate",
      "caption": "new_w = old_w - (lr × gradient). Pick a balanced learning rate so training converges smoothly.",
      "say": "How big of a step should we take? That step size is called the learning rate. Our update rule is: new weight equals old weight minus learning rate times gradient. Too small crawls forever. Too big overshoots and bounces up the walls. A balanced step settles smoothly at three.",
      "start": 83.74,
      "end": 100.19
    },
    {
      "id": "gd-6",
      "label": "7. Backprop Relay",
      "caption": "Backpropagation passes the error backward layer by layer using the chain rule.",
      "say": "Real networks have millions of weights stacked across layers. How does each weight know its share of blame? Backpropagation sends the error backward like a relay team. Using the chain rule, each layer multiplies incoming error by its local slope. Everyone learns which way to nudge.",
      "start": 100.57,
      "end": 115.29
    },
    {
      "id": "gd-7",
      "label": "8. PyTorch Loop",
      "caption": "PyTorch training loop: forward -> loss -> zero_grad() + backward() -> step(). Next: Part 3 Tokens & Embeddings.",
      "say": "In PyTorch, this whole cycle takes four clean lines. Run a forward pass to predict. Measure the loss against the true answer. Call zero grad and backward to compute every gradient. Then call step to update all weights. Next in Part Three, we move from numbers to text using tokens and embeddings.",
      "start": 115.67,
      "end": 134.04
    }
  ]
};
