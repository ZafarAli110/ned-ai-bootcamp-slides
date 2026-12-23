# Module 4 · Instructor Guide

Use the approved plan in the code repository's [Week 4 daily plan](https://github.com/ZafarAli110/ned-ai-bootcamp/blob/feature/module-4-deep-learning/week4/DAILY-PLAN.md). The two decks and student scripts should stay aligned with that plan.

## Saturday · Classes 1 and 2

| Time | Teaching move | Student practice |
|---|---|---|
| 9:00 AM – 9:15 AM | Hook: how does a model recognise a handwritten 7? Introduce the week and class map. | Predict the input and output. |
| 9:15 AM – 10:00 AM | Tensors, shapes, dtypes, device, neuron and layer. | Run Lessons 1 and 2; change a value. |
| 10:00 AM – 11:00 AM | Forward pass, logits, loss, gradient descent, backprop intuition and optimizer. | Calculate one neuron by hand, then run the training-step demo. |
| 11:00 AM – 11:15 AM | Morning break. | |
| 11:15 AM – 1:00 PM | DataLoader, training loop, train/validation split and learning curves. | Run the MNIST MLP and inspect the saved curve. |
| 1:00 PM – 2:00 PM | Lunch and prayer break. | |
| 2:00 PM – 3:00 PM | Underfitting, overfitting, dropout, weight decay, batch normalization and augmentation. | Predict how one changed setting affects validation loss. |
| 3:00 PM – 3:15 PM | Afternoon break. | |
| 3:15 PM – 4:30 PM | Early stopping, checkpointing, learning-rate scheduling and reproducible experiments. | Run the controlled Chapter 2 experiment. |
| 4:30 PM – 5:00 PM | Review the curves and inspect incorrect predictions. | Explain one success and one failure. |

**Teaching checkpoints**
- Start with the 28 × 28 image and explain the batch/channel/height/width dimensions before using them in code.
- Work the small neuron example on the slide before opening `nn.Linear`.
- Explain that logits are raw scores, not probabilities. Cross-entropy receives logits and the correct class ID.
- Say the training loop aloud: forward pass, loss, clear old gradients, backpropagate, optimizer update.
- Keep the test set closed while students compare settings. Select the checkpoint using validation data only.

## Sunday · Classes 3, 4 and 5

| Time | Teaching move | Student practice |
|---|---|---|
| 9:00 AM – 9:15 AM | Show a sample image and ask what a CNN should detect first. | Predict the image tensor shape. |
| 9:15 AM – 10:00 AM | Convolution, filters, stride, padding, pooling and feature maps. | Run the shape and filter lessons. |
| 10:00 AM – 11:00 AM | Pretrained ResNet18, inference transforms, frozen backbone and optional fine-tuning. | Run the transfer-learning mini-project with a small balanced subset. |
| 11:00 AM – 11:15 AM | Morning break. | |
| 11:15 AM – 12:00 PM | Tokenization, sequence length, next-token prediction and embeddings. | Inspect token IDs and next-character counts. |
| 12:00 PM – 1:00 PM | Positional information, Q/K/V, multi-head attention, encoder/decoder and pretrained inference. | Run the tiny Transformer inference example; inspect shapes and latency. |
| 1:00 PM – 2:00 PM | Lunch and prayer break. | |
| 2:00 PM – 3:00 PM | TA-led Class 5: review project brief, data, split, baseline and model checkpoints. | Teams verify image inference before UI integration. |
| 3:00 PM – 3:15 PM | Afternoon break. | |
| 3:15 PM – 4:45 PM | Integrate image and text inference in Streamlit; add input validation and error states. | Run tests, inspect errors and complete the Model Card. |
| 4:45 PM – 5:00 PM | Student demos and explanation. | Explain architecture, metric, failure case and limitation. |

**Teaching checkpoints**
- Use the exact preprocessing transform supplied by the pretrained weights. A mismatch can invalidate the prediction.
- Compare the image model against the majority baseline and inspect class-wise errors. Do not report only one accuracy number.
- Explain token IDs and sequence length before attention. Introduce positional information before multi-head attention.
- A pretrained model is used for inference; this session is not a prompt-engineering or RAG lesson.
- The capstone's required path is the image transfer-learning demo. The autocomplete tab is the extension that joins Chapters 3 and 4.

## Repository and run commands

Code branch: [Week 4 student code](https://github.com/ZafarAli110/ned-ai-bootcamp/tree/feature/module-4-deep-learning/week4)

Slides branch: [Module 4 decks](https://github.com/ZafarAli110/ned-ai-bootcamp-slides/tree/feature/module-4-deep-learning/decks/module-04-day-1.ts)

From the code repository root, with the Week 4 environment active:

```bash
python week4/chapter-01-neural-networks/mini-project/train.py
python week4/chapter-02-training-and-generalization/mini-project/experiment.py
python week4/chapter-03-cnns/mini-project/train.py
python week4/chapter-04-transformers-and-autocomplete/mini-project/train.py
streamlit run week4/chapter-04-transformers-and-autocomplete/mini-project/app.py
```

Optional pretrained Transformer inference requires `week4/requirements-transformers.txt`. The first run downloads `sshleifer/tiny-gpt2`. The CPU path is available for the MLP and small text model; use a small per-class sample for CNN transfer learning if no GPU is available.

## Before class

In the slides repository run `bun run typecheck`, `bun run build:all` and `bun run check:all`. Capture and inspect every Module 4 slide screenshot. In the code repository run `python -m compileall -q week4` and `python -m pytest -q week4/capstone-ai-prediction-studio/tests`. Record any checks that could not be completed. Do not claim the module is fully verified until these checks pass and the rendered slides have been inspected.
