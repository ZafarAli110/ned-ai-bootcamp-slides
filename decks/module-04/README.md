# Module 4 · Instructor Guide and Material Map

The approved [Week 4 daily plan](https://github.com/ZafarAli110/ned-ai-bootcamp/blob/main/week4/DAILY-PLAN.md) is the source of truth. Module 4 contains four trainer-led classes and one TA-led project class.

## Teaching the slope in the Sunday recap

Allow two minutes inside the backpropagation example. Start with the one-hour student. Ask what happens to the penalty as the error moves from −5 to −3. Bring the dots to within 0.1 of −4. The slope stays −8. Show the two strips to explain why both sides count. If time is short, keep the first graph at its starting values.

Switch to the hours graph. Ask students to predict the rise for three hours before moving the slider. Keep the weight increase at 0.1. Each hour adds 0.1 marks, so the change is 0.3. Run `explain_gradient` in `02_learning.py` and compare the average slope with PyTorch. Ask which number stays at 8 until the update.

Before averaging the slopes, spend one minute on the three-hour student. Ask which change reaches the penalty, 0.1 or 0.3. Point to the repeated 0.3 in the two boxes. Name the chain rule after the prediction. Move the weight increase from 0.1 to 0.01 and compare the gap with the output from `explain_chain_rule`. If the slider is unavailable, compare −4.8 with −4.71, then −0.48 with −0.4791.

Use two minutes of the optimizer walkthrough for `demo_3`. Ask whether a student who studied three hours gets the bias three times. Move the bias from 20 to 21. All predictions rise by one mark. Restore 20, average the two slope columns separately and compare steps 1 and 2 with the fixed-bias run. If time is short, show the first update only and keep the five-minute independent exercise.

From 9:20 AM to 9:26 AM, run `03_cnn.py`. Ask where the wall meets the window. Compare two pixels, slide the same four weights across three positions, then move the edge one column left. The map changes from [0, 2, 0] to [2, 0, 0]. The hidden-layer sequence and exam predictor are optional after class.

For the main autocomplete lesson, prepare the tiny word model once before class. Run 01, 02 and 03. Compare the same word in the two sentences, then decide which suggestion to dismiss. The saved slides work without a model file. The hand calculations and model internals are optional in the bonus chapter.

## Delivery map

### Saturday · Classes 1, 2 and 3

| Time | Session | Coverage and student practice |
|---|---|---|
| 9:00 AM – 11:00 AM | Class 1 · Neural Networks & PyTorch Foundations | Tensors, shapes, dtypes, devices, neurons, layers, activations, forward pass, logits, loss, gradients, optimizers, DataLoader and one training update. Students run the MLP lessons and inspect a loss curve. |
| 11:00 AM – 11:15 AM | Break | |
| 11:15 AM – 1:00 PM | Class 2 · Deep Learning Training & Generalization | Train/validation metrics, underfitting, overfitting, SGD/Adam/AdamW, dropout, weight decay, batch normalization, imbalance, augmentation, early stopping, checkpointing, scheduling and experiment tracking. Students run controlled experiments. |
| 1:00 PM – 2:00 PM | Lunch and prayer | |
| 2:00 PM – 3:00 PM | Class 3 · CNNs, Transfer Learning & Pretrained Models | Image tensor layout, convolution, filters, stride, padding, pooling, feature hierarchies, preprocessing, augmentation and transfer learning. Students inspect a pretrained model and its transforms. |
| 3:00 PM – 3:15 PM | Break | |
| 3:15 PM – 5:00 PM | Class 3 · Guided lab | Freeze a pretrained backbone, replace its classifier, optionally fine-tune, compare with a baseline, inspect class-wise errors and record compute/data limitations. |

### Sunday · Class 4 and Class 5

| Time | Session | Coverage and student practice |
|---|---|---|
| 9:00 AM – 9:40 AM | Student marks recap | Run week4/day2/00_student_marks. Trace the neuron, loss, gradient descent, CNN edge detection and output probabilities. Reserve five minutes for the fresh exam. |
| 9:40 AM – 11:00 AM | Class 4 · Attention & Transformers | 9:40 AM predict an ending, 9:50 AM tokens and IDs, 10:05 AM embedding lookup, 10:25 AM next-word suggestions, 10:45 AM try fresh prompts. |
| 11:00 AM – 11:15 AM | Break | |
| 11:15 AM – 1:00 PM | Class 4 · Model Inference | 11:15 AM run the editor, 11:35 AM compare suggestions on new prompts, 11:55 AM sampling and pretrained inference, 12:15 PM serving and failure cases. Protect 12:35 PM to 1:00 PM for Lab 4. Prompt engineering and RAG are out of scope. |
| 1:00 PM – 2:00 PM | Lunch and prayer | |
| 2:00 PM – 3:00 PM | Class 5 · TA-led project | Confirm the task, dataset, licence, split, baseline and model. Debug data loading, tensor shapes and training. |
| 3:00 PM – 3:15 PM | Break | |
| 3:15 PM – 5:00 PM | Class 5 · TA-led project | Save/restore the best checkpoint, complete held-out evaluation and error analysis, build the Streamlit prediction UI, document limitations and demo. |

## Teaching and self-study checkpoints

- Every slide should make sense to a learner who missed the live class. Explain the term, why it matters, what the code assumes, what it does and what output to expect.
- Start with the handwritten 28 × 28 digit image. Explain batch, channel, height and width before using tensor shapes in code.
- Work the neuron calculation before introducing `nn.Linear`.
- Explain that logits are raw class scores, not probabilities. `CrossEntropyLoss` receives logits and class IDs; do not apply softmax first.
- Explain the training sequence: forward pass, loss, clear old gradients, backpropagate, optimizer update.
- Use validation data to compare settings and choose a checkpoint. Keep held-out test data untouched until model choices are fixed.
- For transfer learning, pair the exact pretrained weights with their supplied transforms. Explain frozen parameters and fine-tuning before showing the code.
- Report class-wise metrics and inspect examples; an overall accuracy number can hide weak classes.
- For Class 4, keep the calculations in the bonus section. Students can complete the lab with the three main scripts.
- Class 5 requires one reproducible neural-network or transfer-learning project with a Streamlit prediction UI. FastAPI is optional. Combining the Chapter 4 text demo with the image model is not required.

## Repository map

- [Student code repository](https://github.com/ZafarAli110/ned-ai-bootcamp/tree/main/week4)
- [Day 1 slides](https://github.com/ZafarAli110/ned-ai-bootcamp-slides/blob/main/decks/module-04-day-1.ts)
- [Day 2 slides](https://github.com/ZafarAli110/ned-ai-bootcamp-slides/blob/main/decks/module-04-day-2.ts)

From the code repository root, with the Week 4 environment active:

```bash
python week4/day1/01_neural_networks/05_mini_digit_classifier.py
python week4/day1/02_training_and_generalization/07_mini_experiment.py
python week4/day1/03_cnns/05_mini_cifar10_transfer.py
python week4/day2/00_student_marks/01_neuron.py
python week4/day2/00_student_marks/02_learning.py
python week4/day2/00_student_marks/03_cnn.py
python week4/day2/01_transformers_and_inference/web/train_transformer.py
python week4/day2/01_transformers_and_inference/01_tokenization.py
python week4/day2/01_transformers_and_inference/02_embeddings.py
python week4/day2/01_transformers_and_inference/03_next_token_prediction.py
streamlit run week4/day2/01_transformers_and_inference/web/app.py
python week4/day2/01_transformers_and_inference/bonus/05_pretrained_inference.py
streamlit run week4/day2/02_prediction_studio_starter/app.py
```

The pretrained Transformer inference lesson requires `week4/requirements-transformers.txt`; its first run downloads the small model. The MLP and small text model run on CPU. CNN transfer learning supports CPU with a smaller sample; a Colab GPU is optional.

## Verification checklist

In the slides repository run `bun run typecheck`, `bun run build:all` and `bun run check:all`, then capture and inspect every Module 4 slide. In the code repository run `python -m compileall -q week4` and `python -m pytest -q week4/day2/02_prediction_studio_starter/tests`. Record any checks that could not be completed. Do not describe the module as fully verified until the checks pass and rendered slides have been inspected.
