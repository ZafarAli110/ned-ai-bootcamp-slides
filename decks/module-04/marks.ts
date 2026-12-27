import type { Slide } from "../../src/types.ts";

function lesson(id:string, title:string, question:string, panelHtml:string, conclusion:string, notes:string):Slide {
  return {id:"marks-"+id, part:"marks", layout:"workshop", eyebrow:"Student marks · From a straight line to a neural network", title,question,panelHtml,conclusion,notes};
}
function table(...rows:string[][]) {
  return "<table>"+rows.map((row,i)=>{
    const tag=i?"td":"th";
    return "<tr>"+row.map(cell=>"<"+tag+">"+cell+"</"+tag+">").join("")+"</tr>";
  }).join("")+"</table>";
}
function formula(main:string, detail:string) {
  return '<div class="formula">'+main+'<small>'+detail+'</small></div>';
}
function code(source:string, result:string) {
  return '<pre>'+source+'</pre><div class="result"><b>RESULT</b>'+result+'</div>';
}
function lab(name:string, fallback:string) {
  return '<div style="width:100%" data-marks="'+name+'">'+fallback+'</div>';
}
const records=table(["Study hours","Marks out of 100"],["1","30"],["2","40"],["3","50"]);
export const marksSlides:Slide[]=[
lesson("predict","What would you predict for four hours?",
"Three students took the same exam. These invented records show how many hours each studied.",
records+formula("4 hours → ? marks","Work it out with a neighbour."),
"Which two rows did you compare? Explain your rule before writing any Python.",
"9:00 AM. Give the room 30 seconds. Ask why someone chose 60. Keep the answer hidden until the next slide."),
lesson("weight","Where does the 10 come from?",
"From one hour to two, the marks rise from 30 to 40. Check the next pair too.",
records+formula("(40 − 30) ÷ (2 − 1) = 10","The slope measures the change in marks per extra hour.<br>We use it as the weight multiplying hours."),
"Another 10 marks after 50 gives 60 at four hours. But 4 × 10 gives only 40. What is missing?",
"Ask for the units, marks per hour. These invented records do not prove a causal effect."),
lesson("bias","Where does the 20 come from?",
"Subtract the part explained by hours from each recorded mark.",
table(["Hours","Recorded","Hours × 10","Difference"],["1","30","10","30 − 10 = 20"],["2","40","20","40 − 20 = 20"],["3","50","30","50 − 30 = 20"])+formula("4 × 10 + 20 = 60","The bias is the fixed amount we add."),
"The line predicts 20 marks at zero hours. We have no record for zero hours.",
"Ask whether every student is guaranteed 20 marks. No, it is the intercept of our chosen line."),
lesson("equation","The linear regression equation",
"Predicted marks equal marks per hour times study hours, plus the fixed starting amount.",
formula("y = wx + b","Read it as “y equals w times x plus b.”<br>60 = 10 × 4 + 20")+
table(["Symbol","Role in this example"],["x","Input · 4 hours"],["w","Weight · 10 marks per hour"],["b","Bias · 20 marks"],["y","Marks on the line · 60"]),
"When the recorded mark y differs from the prediction, we write the prediction as ŷ, pronounced “y hat”.",
"9:04 AM. Point to each number. Ask which changes for a new student. Only x changes with a fixed model."),
lesson("neuron","What is a linear neuron?",
"A neuron adds up weighted inputs and a bias, then applies a rule called an activation.",
code(`def weighted_score(hours, weight, bias):
    return hours * weight + bias

def identity(score):
    return score  # Keep the score unchanged.

def linear_neuron(hours, weight, bias):
    score = weighted_score(hours, weight, bias)
    return identity(score)

print(linear_neuron(4, 10, 20))`,"60 marks\n\n4 × 10 + 20 = 60"),
"The score is already in marks. We name identity to show the activation choice.",
"Ask what changes if we replace return identity(score) with return score. Both give 60 marks. Identity also passes through values outside 0 to 100. Later compare ReLU and sigmoid at the same score."),
lesson("line","Can you fit all three marks?",
"Move the weight while keeping the bias at 20. Then change only the bias. The dots are recorded marks.",
lab("line","At weight 8 and bias 20, the line predicts 28, 36 and 44 marks. The records are 30, 40 and 50."),
"The weight changes the steepness. The bias moves the whole line up or down without changing its steepness.",
"9:06 AM. Invite a student to land on all dots with 10 and 20. Reset before comparing."),
lesson("changed","What if the marks change?",
"Study hours stay the same. Only the recorded marks change. Does the same increase in hours always give the same increase in marks?",
table(["Hours","Original marks","Changed marks"],["1","30","32"],["2","40","38"],["3","50","52"])+formula("38 − 32 = 6<br>52 − 38 = 14","A straight line can add only one fixed amount per extra hour."),
"Try weights 8, 10 and 12 with bias 20. If every line misses at least one student, how can we choose?",
"9:07 AM. Ask why the best-looking line might still miss. Compare only the changed records from now on."),
lesson("error","What does the sign of an error tell us?",
"An error is the signed difference between a prediction and its recorded answer. We subtract the recorded mark from the prediction.",
table(["Hours","Prediction at weight 10","Recorded","Error in marks"],["1","10 × 1 + 20 = 30","32","30 − 32 = −2"],["2","10 × 2 + 20 = 40","38","40 − 38 = +2"])+formula("−2 + 2 = 0","Did either prediction land on the correct mark?"),
"Negative means too low. Positive means too high. Adding the two errors hides both misses.",
"Pause before discussing penalties. Ask students for a rule that counts both mistakes."),
lesson("penalty","How does a loss function score a mistake?",
"A loss function assigns a penalty by comparing a prediction with its answer.",
code(`def prediction_error(prediction, actual):
    """Keep the direction of the miss."""
    return prediction - actual

def squared_loss(error):
    """Give equal misses the same penalty."""
    return error * error

error = prediction_error(28, 32)
print(error, squared_loss(error))`,"−4 marks of error\n\n16 squared marks of loss"),
"With squared loss, −2 and +2 each cost 4 squared marks. A perfect guess costs zero.",
"Ask for the loss at +4. It is 16. A loss can score one row. We will average three penalties next."),
lesson("errors","Follow the weight 8 guess through all three rows",
"Predict with 8 marks per hour and a bias of 20. Which record contributes the largest penalty?",
table(["Hours","Recorded","Prediction","Signed error in marks","Squared loss"],["1","32","28","28 − 32 = −4","16"],["2","38","36","36 − 38 = −2","4"],["3","52","44","44 − 52 = −8","64"]),
"The third prediction misses by 8 marks. Squaring gives 64 squared marks. How can we summarize the three penalties?",
"Trace each row in demo_4 of 01_neuron.py. Ask the room to average the last column."),
lesson("loss","One number for all three mistakes",
"A loss measures how far our predictions miss the answers. Mean squared error (MSE) averages the squared errors.",
formula("(16 + 4 + 64) ÷ 3 = 28","We square each error so positive and negative mistakes cannot cancel.")+
table(["Weight","Predictions","MSE"],["8","28, 36, 44","28"],["10","30, 40, 50","4"],["12","32, 44, 56","17.33"]),
"Weight 10 has the lowest loss of these three guesses. Could a weight between 10 and 12 do better?",
"9:10 AM. Check 10 by hand. Errors −2, +2 and −2 give 12 divided by 3. Loss on these rows says nothing about new students."),
lesson("decimals","Can a decimal weight beat 10?",
"Keep the same three students and bias 20. Predict whether the next loss will rise or fall before trying each guess.",
'<div data-trials style="width:100%">At weight 10 the mean squared error is 4. What do you expect at 10.1?</div>',
"Each dot represents a weight you tried. When would you stop moving right? Where would you look more closely?",
"9:11 AM. Pause demo_5. Ask for a prediction at 10.1. Step to 10.4 and ask what changed. Try the last two guesses only after the room suggests smaller steps. Run demo_6."),
lesson("search","Who chose the next weight?",
"At 10.3, moving right to 10.4 made the loss worse. A smaller move to the left gave us another candidate.",
table(["Trial weight","MSE in squared marks"],["10.2000","3.6533"],["10.2857","3.6190"],["10.3000","3.6200"],["10.4000","3.6800"])+formula("10.2857 or 10.3000?","Both losses round to 3.62 at two decimal places. Compare before rounding."),
"Python compared our guesses. We chose every one. With thousands of weights, how could Python choose a direction and a step size for each?",
"10.2857 is the best of our guesses with bias fixed. Direct solutions also exist for a straight line. Open 02_learning.py now. Restart at 8 without supplying the answer."),
lesson("slope","Which way should the weight move?",
"Keep the bias at 20. Each point on the loss curve asks how badly one possible weight fits the same three students.",
lab("slope","At weight 8 the MSE is 28. At 10 it is 4. At 12 it is 17.33."),
"The gradient here is the slope of loss against weight. A downhill slope to the right means increasing the weight a little helps.",
"Slide from 8 to 12. Ask why moving right eventually hurts. The slope of the loss curve differs from the slope of the marks line."),
lesson("gradient","Where does the slope at 8 come from?",
"Compare weights half a step on either side of 8. Use the same hours, marks and bias of 20 each time.",
table(["Weight","Predicted marks","MSE"],["7.5","27.5, 35, 42.5","39.83"],["8","28, 36, 44","28.00"],["8.5","28.5, 37, 45.5","18.50"])+
formula("18.50 − 39.83 ≈ −21.33","Divide the change in loss by the change in weight.<br>Here 8.5 − 7.5 = 1, so we divide by 1."),
"The negative sign tells us loss falls as we move right near 8. PyTorch can calculate the slope directly.",
"9:12 AM. This symmetric comparison gives the exact middle slope for this quadratic before rounding. In general nearby points give an estimate."),
lesson("step","Gradient descent takes one step downhill",
"At weight 8, PyTorch finds a loss slope of about −21.33. The learning rate controls how much of that slope we use.",
formula("New weight = old weight − rate × gradient","8 − 0.1 × (−21.33) ≈ 10.13<br>Subtracting a negative moves the weight up.") ,
"Gradient descent repeats this update. Here the loss falls from 28 to about 3.73. What if we take a larger step?",
"9:13 AM. The gradient is local. PyTorch uses the full value, displayed numbers are rounded. Positive gradients move us left."),
lesson("train","Watch the line and loss move together",
"Step once. Watch the line on the left and the loss on the right. Bias stays at 20.",
lab("train","Step 0 uses weight 8 and loss 28. At rate 0.1 the first step gives weight 10.13 and loss 3.73."),
"Try 0.01, 0.10 and 0.25. Changing the rate restarts training. Which steps go too far?",
"9:15 AM. Start at 0.10. Ask for a prediction before each run. Auto stops after ten updates. Bias stays at 20."),
lesson("tensor","Why use a tensor for three students?",
"A tensor is a collection of numbers arranged in a shape. Here the shape [3] means three numbers along one dimension.",
code(`import torch
times = [1.0, 2.0, 3.0]
print(times * 2)  # A list repeats.
hours = torch.tensor(times)
print(hours * 2)  # Each number doubles.
marks = torch.tensor([32., 38., 52.])`,"List repeats\n[1, 2, 3, 1, 2, 3]\n\nTensor doubles\n[2, 4, 6]"),
"Each input keeps its place. The first hour value still matches 32 marks. The same neuron can process all three students in one call.",
"9:16 AM. Compare the Python loop in demo_0 of 02_learning.py. Ask whether three students require three different weights."),
lesson("forward","What happens in the forward pass?",
"A forward pass takes inputs through the model to produce predictions. Here we use one neuron for the whole batch of three students.",
code(`# Continue with hours, marks and neuron_helpers.py.
weight = torch.tensor(8., requires_grad=True)
bias = 20
predictions = feed_forward(hours, weight, bias)
errors = prediction_error(predictions, marks)
penalties = squared_loss(errors)
loss = penalties.mean()
print(loss.item())`,"Predictions 28, 36, 44\nErrors −4, −2, −8\nPenalties 16, 4, 64\n\nMean loss 28"),
"We chose 8 marks per hour as our first guess. requires_grad=True tells PyTorch to track calculations involving the weight. It stays at 8.",
"Open demo_1 in 02_learning.py. Show feed_forward in neuron_helpers.py. Ask whether we need recorded marks to predict. We need them to check the prediction."),
lesson("square","How steep is the penalty curve at error −4?",
"We predicted 28 marks. The student scored 32. Our error is −4. Compare the two dots one mark either side of −4.",
lab("square","At error −5 the penalty is 25. At −3 it is 9. The slope is (9 − 25) ÷ 2 = −8."),
"Slope = change in penalty ÷ change in error. Bring the dots closer. Then try errors −2, 0 and +2. What pattern do you see?",
"Ask for the two squares before reading the output. At distance 0.1 the penalties are 16.81 and 15.21, exactly as in explain_gradient. The slope stays −8. Try −2, 0 and 2 with slopes −4, 0 and 4. Equal distances give the exact middle slope for a square."),
lesson("twice","Why does squaring give us a 2?",
"As error moves from −5 to −3, the penalty shrinks from 25 to 9. Picture a square losing two strips.",
`<div style="display:flex;align-items:center;justify-content:space-evenly;width:100%">
<svg viewBox="0 0 340 300" style="width:38%;max-height:300px" role="img" aria-label="A five by five square contains a three by three square and two strips of width two. The strips have areas ten and six.">
<g stroke="currentColor" stroke-width="2">
<path fill="var(--cyan)" fill-opacity=".25" d="M52 30h240v96H52z"/>
<path fill="var(--coral)" fill-opacity=".25" d="M196 126h96v144h-96z"/>
<path fill="none" d="M52 126h144v144H52z"/></g>
<g fill="currentColor" text-anchor="middle" font-size="21"><text x="172" y="85">5 × 2 = 10</text><text x="124" y="205">3 × 3 = 9</text><text x="244" y="205">3 × 2</text><text x="244" y="231">= 6</text></g></svg>
<div style="line-height:1.65">The two strips remove 10 + 6 = 16.<br>The error moves right by 2 marks.<br><b>Slope = −16 ÷ 2 = −8</b><br>Dividing by 2 cancels each strip’s width.<br>That leaves the two lengths, 5 + 3 = 8.</div></div>`,
"The lengths average 4, so their sum is twice 4. The penalty fell, so the slope is negative. For a squared penalty, slope = 2 × error.",
"Point to the two strips. Side lengths are positive distances from zero. Shrink the width on the previous graph. At errors −4.1 and −3.9 the lengths still add to 8. Both approach 4. The 2 in the rule comes from two changing sides, even when the gap is 0.2."),
lesson("hours","Why multiply by study hours?",
"Raise the weight from 8 to 8.1 marks per hour. Keep the bias at 20. If one hour adds 0.1 to the prediction, what happens at three hours?",
lab("hours","At three hours the prediction rises from 44 to 44.3. The error rises from −8 to −7.7. A weight change of 0.1 moved the error by 0.3."),
"The recorded mark stays fixed, so the error moves just as much as the prediction. Each hour adds another copy of the weight change.",
"Move through 1, 2 and 3 hours. The rise is 0.1, 0.2 and 0.3. Divide by 0.1 to get 1, 2 and 3. The graph now shows prediction against weight. Ask which student is most sensitive and why."),
lesson("links","Why multiply the two slopes?",
"The third student studied 3 hours and scored 52. Our prediction was 44. If we raise the weight by 0.1, which change reaches the penalty?",
`<div style="width:100%"><div class="flow">
<div><b>Weight</b>8 becomes 8.1.<br>Change = +0.1</div>
<div><b>Error</b>−8 becomes −7.7.<br>+0.1 × 3 = <strong>+0.3</strong></div>
<div><b>Penalty estimate</b>At −8 the slope is −16.<br><strong>+0.3</strong> × (−16) = −4.8</div>
</div><p style="text-align:center;margin:24px 0 0">The second step uses the change in <b>error</b>. It receives three times the original change.</p></div>`,
"The chain rule says to multiply slopes along a path of linked calculations. Here the penalty slope as weight changes is 3 × (−16) = −48.",
"Cover the last box. Ask whether −16 should multiply 0.1 or 0.3. The error changed by 0.3 because the prediction rose by 0.3 and 52 stayed fixed. Write (0.1 × 3) × (−16) = 0.1 × (3 × −16). Adding the slopes would ignore that the second acts on the result of the first. Ask whether −48 is a slope or the actual change."),
lesson("chain","How close is the chain rule estimate?",
"Start at weight 8 and bias 20 every time. For the three-hour student, the error is −8 and the penalty is 64. Try a smaller weight increase.",
lab("chain","At +0.1 the slope predicts a change of −4.8. Squaring −7.7 gives 59.29, a change of −4.71. At +0.01 the changes are −0.48 and −0.4791."),
"The chain rule gives the exact slope at 8. The penalty curve bends, so the slope gives a closer estimate of the change when we take a smaller step.",
"Try 0.1 and then 0.01. Before moving, ask what will happen to the gap. Run explain_chain_rule inside demo_1 of 02_learning.py. The estimates and actual changes should match the table. This is a comparison, not a training update."),
lesson("torch","How does backpropagation work backwards?",
"Backpropagation works backwards from the loss. It uses the chain rule to find how the loss changes with each weight.",
table(["Hours","Error","Slope of squared loss","Contribution to weight slope"],["1","−4","2 × (−4) = −8","−8 × 1 = −8"],["2","−2","2 × (−2) = −4","−4 × 2 = −8"],["3","−8","2 × (−8) = −16","−16 × 3 = −48"]),
"Multiply the two slopes to get 2 × error × hours for each student. Our loss is an average, so we average these results. (−8 − 8 − 48) ÷ 3 ≈ −21.33.",
"Run explain_gradient in demo_1. For three hours the penalty slope is −16 per mark of error. Each unit of weight moves error by 3 marks, so −16 × 3 gives −48. Compare with backpropagation(loss). The weight is still 8."),
lesson("optimizer","Which line changes the weight?",
"An optimizer uses gradients to update the numbers we want to learn. Continue with the same three students.",
code(`optimizer = torch.optim.SGD([weight], lr=0.1)
for step in range(6):
    predictions = feed_forward(hours, weight, bias)
    errors = prediction_error(predictions, marks)
    loss = squared_loss(errors).mean()
    optimizer.zero_grad()  # Clear old gradients.
    backpropagation(loss)  # Find the slope.
    optimizer.step()       # Update the weight.
print(round(weight.item(), 2))`,"10.29 marks per hour\n\nThe bias stayed at 20."),
"Inside backpropagation, loss.backward() finds the slope. The first optimizer.step() changes 8 to 10.13. Each pass through all three rows is one epoch.",
"9:18 AM. Run demo_2. SGD means stochastic gradient descent. With the full batch this is ordinary gradient descent."),
lesson("shift","Why did we keep the bias at 20?",
"Our first line gave 20 marks at zero hours. We kept 20 to study the weight alone. The marks changed, so should we still trust 20?",
lab("shift","At weight 8, moving the bias from 20 to 21 moves the predictions from 28, 36, 44 to 29, 37, 45."),
"Keep the weight at 8. Raise the bias by 1. Each prediction rises by 1 mark because we add the bias once, regardless of hours.",
"Start demo_3. Ask for all three new predictions before moving the slider. The line shifts up without tilting. Return to 20 before finding the two gradients. The bias is a starting guess, not a recorded zero-hour score."),
lesson("two-slopes","How do we calculate both gradients?",
"Start at weight 8 and bias 20. For each slope, imagine moving just one number. The weight counts once per hour. The bias counts once per student.",
table(["Hours","Error","Twice the error","Weight slope","Bias slope"],
["1","−4","−8","−8 × 1 = −8","−8 × 1 = −8"],
["2","−2","−4","−4 × 2 = −8","−4 × 1 = −4"],
["3","−8","−16","−16 × 3 = −48","−16 × 1 = −16"],
["Mean","","","−64 ÷ 3 ≈ −21.33","−28 ÷ 3 ≈ −9.33"]),
"These two slopes form the gradient of our mean loss. Both are negative, so a small increase in each number should lower the loss.",
"Ask why the last row uses 3 for the weight but 1 for the bias. The student gets three copies of the weight and one copy of the bias. In Python compare penalty_slopes * hours and penalty_slopes * 1."),
lesson("both","How do we update both numbers together?",
"Use the same predictions to find both slopes. For each number, subtract 0.1 times its own slope. Move to step 1 to check your answers.",
lab("both","Weight becomes 8 − 0.1 × (−21.33) ≈ 10.13. Bias becomes 20 − 0.1 × (−9.33) ≈ 20.93. Mean loss falls from 28 to 3.85."),
"In demo_3, PyTorch tracks both numbers. One backward pass finds both slopes. With [weight, bias] in the optimizer, one step updates both.",
"Before moving the slider ask if we should use predictions from the new weight to find the bias gradient. No. Read both slopes from the same row of training. Compare demo_2 with demo_3. At step 1 the losses are 3.73 and 3.85. At step 2 they are 3.62 and 3.56. These are training losses only. Step 6 is a stopping point, not a claim of the best possible fit."),
lesson("adam","What changes with a different optimizer?",
"With many weights, some may need smaller updates than others. An optimizer decides how to apply each gradient.",
table(["Optimizer","How it uses the gradient"],["Basic SGD","Multiplies each current gradient by the same learning rate."],["Adam","Uses past gradients to adjust the step for each weight."],["AdamW","Uses Adam and separately shrinks weights a little. This is weight decay."]),
"Compare one change at a time on the same validation rows, examples kept aside to help choose a model.",
"Ask which must win. None. Our three training rows demonstrate arithmetic only. A falling training loss alone cannot show generalization."),
lesson("pixels","Where does the window begin?",
"A pixel is one tiny square of a picture. In this picture 0 means dark wall and 1 means bright window. Where does dark change to bright?",
`<div style="--bright:light-dark(var(--paper),var(--ink));--dark:var(--navy);display:grid;grid-template-columns:repeat(4,110px);gap:5px">${[0,0,1,1,0,0,1,1].map(pixel=>'<div style="background:var(--'+(pixel?'bright':'dark')+');color:var(--'+(pixel?'dark':'bright')+');border:2px solid var(--ink);text-align:center;line-height:90px;font-size:34px">'+pixel+'</div>').join("")}</div>`,
"Look at two neighbouring pixels at a time. Which pair changes from 0 to 1?",
"9:20 AM. Open 03_cnn.py. Read both rows left to right. Ask someone to point at the boundary between columns two and three. The picture is a grid of numbers."),
lesson("pair","Can two pixels tell us where the edge is?",
"Subtract the left pixel from the right pixel. A positive answer means the picture gets brighter as we move right.",
table(["Pair","Right minus left","Score"],["Dark, dark","0 − 0","0"],["Dark, bright","1 − 0","1"],["Bright, bright","1 − 1","0"],["Bright, dark","0 − 1","−1"]),
"Our neuron can do the same subtraction. Give the left pixel weight −1 and the right pixel weight +1. Keep the bias at zero.",
"9:21 AM. Run demo_1. Ask why two bright pixels give zero. They are equally bright. For the reverse edge explain why we only keep positive scores."),
lesson("cnn","How does a CNN find the edge?",
"A convolutional neural network (CNN) looks for patterns in images. A filter is a small grid of weights. Slide it across the picture.",
'<div data-cnn style="width:100%">Left gives 0. Middle gives 1 + 1 = 2. Right gives 0. Each stop uses the same four weights.</div>',
"At each stop, add the two row scores. ReLU keeps a positive score and turns a negative score into zero. Which stop finds the edge?",
"9:23 AM. Start left, predict the middle, then click Right. A patch is the part under the filter. Four pixels feed one neuron. This is one operation inside a CNN. We chose the weights. Training usually learns them."),
lesson("map","What does the row of scores tell us?",
"A feature map records the score at each position. Here a high score tells us where the picture changes from dark to bright.",
code(`# In 03_cnn.py, Python counts from zero.
left = scan_patch(0)
middle = scan_patch(1)
right = scan_patch(2)
feature_map = [left, middle, right]
print(feature_map)`,"[0, 2, 0]\n\nThe middle pair changes in both rows."),
"Change both rows to [0, 1, 1, 1]. Predict where the 2 will move. A full CNN can combine many such clues to recognise an object.",
"9:25 AM. Run demo_2, edit the two rows and rerun. Expect [2, 0, 0]. Restore the picture. This detects a particular edge and cannot identify a window by itself."),
lesson("sigmoid","What if we want a chance of passing?",
"Use a separate example score, hours − 3.5. At two hours that gives −1.5. A probability must stay between 0 and 1.",
lab("sigmoid","At 4 hours the score is 0.5. Sigmoid converts it to about 0.622, or 62.2%."),
"Sigmoid bends a straight score into an S-shaped probability curve. A linear score followed by sigmoid is logistic regression.",
"9:26 AM. Try 3.5 hours. This gives 50%. We chose the score for illustration. A sigmoid alone cannot follow our rise and fall."),
lesson("activations","One score, three types of neuron",
"Give each neuron the same hours, weight 1 and bias −6. Only the activation differs. Try 4, 6 and 8 hours.",
lab("activations","At 4 hours the score is −2. Identity returns −2, ReLU returns 0 and sigmoid returns about 0.119."),
"Each neuron calls weighted_score first. The activation decides what goes to the next layer. These outputs illustrate the rules, not exam results.",
"9:27 AM. Compare the three outputs on screen. Distinguish this controlled example from the separate pass rule with bias −3.5."),
lesson("softmax","Which grade is most likely?",
"Softmax acts on a whole list of scores. It gives each grade a share of one total. Raise only B.",
lab("softmax","Scores 3, 2, 1, 0 give A 64.4%, B 23.7%, C 8.7% and D 3.2%."),
"Apply math.exp to each score, then divide each result by their sum. The shares total 100%.",
"At 3 for B, ask why A drops without changing A. Both share the same denominator. exp raises about 2.718 to the score."),
lesson("tasks","One exam, three different questions",
"Regression predicts a number. Classification predicts a category. The answer determines which output rule we use.",
table(["Question","Output rule","How training measures mistakes"],["How many marks?","Keep the number.","MSE averages squared errors."],["Pass or fail?","Sigmoid for pass.","Binary cross-entropy penalizes low probability for the true outcome."],["Which grade?","Softmax across grades.","Cross-entropy penalizes low probability for the recorded grade."] ),
"Deep learning uses multiple layers to learn useful intermediate values. The question determines the final output and loss.",
"9:30 AM. PyTorch CrossEntropyLoss expects raw scores and BCEWithLogitsLoss includes sigmoid internally. Avoid applying either twice."),
lesson("practice","Your turn with a fresh exam",
"Open lab_0_student_marks.md in week4/day2/00_student_marks. Write a neuron in a blank file.",
table(["Hours","Marks"],["1","25"],["2","40"],["3","55"])+
'<div>1. Find the weight and bias. Predict four hours.<br><br>2. Change only the last mark to 52.<br>Keep your line. What is its MSE?<br><br><a href="https://github.com/ZafarAli110/ned-ai-bootcamp" target="_blank" rel="noopener">Course code ↗</a> <a href="https://github.com/ZafarAli110/ned-ai-bootcamp-slides" target="_blank" rel="noopener">Slides ↗</a></div>',
"Compare your function with 01_neuron.py. Which numbers stay fixed when you predict for a new student?",
"9:32 AM. Protect five minutes. Offline, open the local folder. Weight 15, bias 10, prediction 70. One squared error of 9 divided by 3 gives 3."),
lesson("bridge","From exam marks to the next word",
"Check your line first. Then follow how the input and the possible answers change across three projects.",
table(["Project","Input","What the model calculates"],["Fresh exam","4 hours","15 × 4 + 10 = 70 marks. The changed records give MSE (0 + 0 + 9) ÷ 3 = 3."],["CNN edge detector","Photo pixels","The same four weights find where the picture gets brighter."],["Today’s autocomplete","Text so far","The model gives each possible next piece of text a score."]),
"Using learned weights to make a prediction is inference. Which earlier words should affect the next suggestion?",
"9:39 AM. Recall the digit reader and the frozen ResNet18 photo model. Check who saved the checkpoint. Move to autocomplete at 9:40 AM.")
];


// Keep the longer exam example available after the main class.
const bonusLessons:Slide[]=[
lesson("bend","Can a straight line rise and then fall?",
"Six new students took our invented exam. The first four marks follow 10 × hours + 20. What does that line predict at 8 hours?",
lab("bend","Hours 0, 2, 4, 6, 8, 10 give marks 20, 40, 60, 80, 60, 40. A straight line keeps one slope."),
"The line predicts 100 marks at 8 hours. We recorded 60. Try moving the weight and bias. Can one straight line rise and then fall?",
"These are separate invented records. Avoid inferring fatigue. Ask whether stacking two straight lines fixes this."),
lesson("hidden","Can two linear neurons fix the mistake?",
"A neural network connects neurons. The first neuron sends its answer to the next one. Try doubling the hours first.",
lab("stack","At 8 hours the first neuron gives 2 × 8 = 16. The second gives 5 × 16 + 20 = 100 marks. The recorded mark is 60."),
"We chose 2 and 5 because 2 × 5 = 10. Even with different weights, a chain of linear neurons still gives a straight line.",
"Run compare_linear_neurons(). Try 4, 6 and 8. Ask who supplied 16. The model calculated it. The second neuron receives 16 as its input. Ask what needs to change after six hours."),
lesson("layers","What is a hidden layer?",
"A layer is one stage of a network. A hidden layer is a group of one or more neurons between the input and the final prediction.",
'<div class="flow"><div><b>Input</b>The student supplies 8 hours.</div><div><b>Hidden layer</b>One neuron calculates 2 × 8 + 0 = 16. It passes 16 forward.</div><div><b>Output layer</b>One neuron predicts 5 × 16 + 20 = 100 marks.</div></div>',
"The record contains 8 hours and 60 marks. The network calculates 16 internally. That is why we call it hidden. What if we also counted hours beyond six?",
"Point to each number. The actual mark only checks the prediction. Ask whether hidden means impossible to see. Print hidden_value to see it. We will replace the doubling rule with two useful calculations side by side."),
lesson("relu","How many hours came after hour six?",
"Subtract 6 from the study time. At 4 hours the score is −2. How many extra hours should we count?",
lab("extra","At 4, 6 and 8 hours the scores are −2, 0 and 2. ReLU keeps the larger of zero and the score, giving 0, 0 and 2 extra hours."),
"ReLU means Rectified Linear Unit. This activation keeps the larger of zero and the score. The graph bends at six hours, so this rule is nonlinear.",
"Run demo_0. Move from 4 to 6 to 8. Equal increases in hours give different increases in the output. Read max(0, hours − 6) aloud. These outputs are hours, not marks."),
lesson("correction","Why give extra hours a weight of −20?",
"Our first hidden neuron keeps all hours. Our second counts hours beyond six. At 8 hours they give 8 and 2. The original line gives 100 marks. We need 60.",
table(["Weight per extra hour","Calculation at 8 hours","Prediction"],["0","100 + 0 × 2","100 marks"],["−10","100 − 10 × 2","80 marks"],["−20","100 − 20 × 2","60 marks"]),
"We need to remove 40 marks across 2 extra hours. That gives −20 per extra hour. Each hour after six now adds 10 and subtracts 20, a net change of −10.",
"Ask what happens with −10 before showing the final row. It only cancels the rise. These are hand-picked values from six invented records. Ask why a four-hour student keeps all 60 marks."),
lesson("connect","How do we connect three neurons?",
"Both hidden neurons receive the same hours. Each sends one number to the output neuron. Try 4, 6 and 8 hours.",
lab("trace","8 hours gives ReLU(8) = 8 and ReLU(8 − 6) = 2. The output neuron gives 8 × 10 + 2 × (−20) + 20 = 60 marks."),
"We have two hidden neurons side by side and one output neuron. The input is the study time. The two hidden values are hours. Only the output gives marks.",
"Ask which number is a recorded mark. Neither hidden number is a label. Trace hidden_layer(8) in 03_hidden_layer.py."),
lesson("network","Build the bend with two hidden neurons",
"Compare the same six records. Start with all hours. Then include the extra hours. Which predictions change?",
lab("network","At 8 hours the two values are 8 and 2. The output is 20 + 10 × 8 − 20 × 2 = 60 marks."),
"After six hours each extra hour adds 10 and subtracts 20. The net change is −10. We chose these weights by hand.",
"Start with one neuron. Add the second and move to 7 hours. Ask what changed at 6. Compare 03_hidden_layer.py."),
lesson("network-code","Can you trace seven hours through Python?",
"A forward pass uses the hidden layer first and the output layer second. Predict both hidden values before running demo_1 in 03_hidden_layer.py.",
code(`# Use the two functions from 03_hidden_layer.py.
def neural_network(hours):
    # Get two numbers from one input.
    all_hours, extra_hours = hidden_layer(hours)
    # Combine them to predict a mark.
    prediction = linear_output_neuron(all_hours, extra_hours)
    return prediction

print(neural_network(7))`,"All hours = 7\nExtra hours = 1\n\n70 − 20 + 20\n= 70 marks"),
"We chose the numbers by hand. In the mini-project, we keep the hidden calculations and let Python learn the two output weights and one bias.",
"Ask for a prediction at 9 hours on paper. Expect 9 and 3, then 90 − 60 + 20 = 50. Seven hours and nine hours have no recorded answers in these six rows. Move from predicting a mark to asking about passing."),
lesson("project","Can Python learn the three numbers?",
"Run 04_mini_exam_predictor.py. We supply the bend at six hours. The output neuron learns two weights and a bias from six invented records.",
table(["Prediction for 7 hours","What goes into the final neuron"],["All study hours","ReLU(7) = 7"],["Hours beyond six","ReLU(7 − 6) = 1"],["Hand calculation","20 + 10 × 7 − 20 × 1 = 70 marks"],["One trained run","19.61 + 10.09 × 7 − 20.15 × 1 ≈ 70.1 marks"]),
"Compare the average, straight line and two hidden neurons on the same three validation rows. Check the winner once on two separate test rows.",
"Show the run. AdamW updates only the output neuron. The bend was chosen by hand. Ask which inputs the model received."),
];
export const hiddenBonus:Slide[]=bonusLessons.map(slide=>({
  ...slide, part:"hidden-bonus", eyebrow:"Optional bonus · Hidden layers"
}));
