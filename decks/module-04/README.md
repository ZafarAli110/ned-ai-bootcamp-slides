# Module 4 · Instructor Guide and Material Map

The approved [Week 4 daily plan](https://github.com/ZafarAli110/ned-ai-bootcamp/blob/feature/module-4-deep-learning/week4/DAILY-PLAN.md) is the source of truth. Module 4 contains four trainer-led classes and one TA-led project class.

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
| 9:00 AM – 11:00 AM | Class 4 · Attention & Transformers | Tokenization, sequence length, next-token prediction, embeddings, positional information, Q/K/V and self-attention. Students inspect token IDs and attention shapes. |
| 11:00 AM – 11:15 AM | Break | |
| 11:15 AM – 1:00 PM | Class 4 · Model Inference | Multi-head attention, encoder/decoder roles, pretrained inference, batching, input/output shapes, latency, memory, failure cases, introductory FastAPI and Streamlit. Prompt engineering and RAG are out of scope. |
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
- In Class 4, explain token IDs and sequence length before attention. Treat Q/K/V as learned representations with clear roles, not unexplained acronyms.
- Class 5 requires one reproducible neural-network or transfer-learning project with a Streamlit prediction UI. FastAPI is optional. Combining the Chapter 4 text demo with the image model is not required.

## Repository map

- [Student code repository](https://github.com/ZafarAli110/ned-ai-bootcamp/tree/feature/module-4-deep-learning/week4)
- [Day 1 slides](https://github.com/ZafarAli110/ned-ai-bootcamp-slides/blob/feature/module-4-deep-learning/decks/module-04-day-1.ts)
- [Day 2 slides](https://github.com/ZafarAli110/ned-ai-bootcamp-slides/blob/feature/module-4-deep-learning/decks/module-04-day-2.ts)

From the code repository root, with the Week 4 environment active:

```bash
python week4/chapter-01-neural-networks/mini-project/train.py
python week4/chapter-02-training-and-generalization/mini-project/experiment.py
python week4/chapter-03-cnns/mini-project/train.py
python week4/chapter-04-transformers-and-autocomplete/mini-project/train.py
python week4/chapter-04-transformers-and-autocomplete/lessons/06_pretrained_inference.py
streamlit run week4/capstone-ai-prediction-studio/app.py
```

The pretrained Transformer inference lesson requires `week4/requirements-transformers.txt`; its first run downloads the small model. The MLP and small text model run on CPU. CNN transfer learning supports CPU with a smaller sample; a Colab GPU is optional.

## Verification checklist

In the slides repository run `bun run typecheck`, `bun run build:all` and `bun run check:all`, then capture and inspect every Module 4 slide. In the code repository run `python -m compileall -q week4` and `python -m pytest -q week4/capstone-ai-prediction-studio/tests`. Record any checks that could not be completed. Do not describe the module as fully verified until the checks pass and rendered slides have been inspected.
