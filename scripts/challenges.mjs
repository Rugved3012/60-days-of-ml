// The 60-day plan. Each task is sized for 15–40 minutes and builds on the previous weeks.
// Edit freely: the helper script and README progress table read from this list.

export const WEEKS = [
  'Python & NumPy foundations',
  'pandas & exploratory data analysis',
  'Visualization & statistics',
  'Classic ML with scikit-learn',
  'Model evaluation & tuning',
  'Unsupervised learning',
  'Neural networks from scratch',
  'Deep learning with PyTorch',
  'Applied projects',
];

export const CHALLENGES = [
  // Kick-off project
  { title: 'Fake news detection', week: 8, task: 'Train a classifier that labels news articles as real or fake. Use TF-IDF features with logistic regression on ~44k labelled articles, report accuracy, precision, recall and F1 on a held-out test set, and check whether the model is learning the content or just a shortcut in the data.' },

  // Week 1 — Python & NumPy foundations
  { title: 'Array reshaping drills', week: 0, task: 'Create a 4x6 matrix with np.arange; practise reshape, transpose, flatten, stacking (vstack/hstack) and slicing rows/columns. Write 5 assertions that check shapes.' },
  { title: 'Broadcasting', week: 0, task: 'Normalize each column of a 100x5 random matrix to zero mean and unit variance using broadcasting only (no loops). Verify with np.allclose.' },
  { title: 'Matrix multiplication by hand', week: 0, task: 'Implement matmul with triple loops, compare its result and speed against A @ B for 50x50 matrices.' },
  { title: 'Boolean masks', week: 0, task: 'Generate 10,000 simulated exam scores; use masks to count passes/fails, clip outliers, and compute grade buckets with np.select.' },
  { title: 'Random walks', week: 0, task: 'Simulate 500 one-dimensional random walks of 1,000 steps with NumPy; report the mean final distance and the fraction that ever crossed ±30.' },
  { title: 'Euclidean distances', week: 0, task: 'Write a fully vectorized pairwise-distance function for N points in D dimensions (no loops). Check it against scipy.spatial.distance.cdist.' },

  // Week 2 — pandas & EDA
  { title: 'Load and inspect a dataset', week: 1, task: 'Load the Titanic dataset (seaborn.load_dataset("titanic")). Report shape, dtypes, missing values per column and 5 summary statistics in notes.' },
  { title: 'Cleaning missing data', week: 1, task: 'On Titanic: impute age by passenger class median, drop columns with >70% missing, and explain each decision in notes.' },
  { title: 'GroupBy insights', week: 1, task: 'Compute survival rate by sex, class and age band (pd.cut). Write three findings in plain English.' },
  { title: 'Merging tables', week: 1, task: 'Create two small DataFrames (customers, orders) and practise inner/left/outer merges. Compute revenue per customer, including customers with no orders.' },
  { title: 'Time series basics', week: 1, task: 'Generate a daily sales series for one year; resample to weekly/monthly, compute a 7-day rolling mean, and find the best month.' },
  { title: 'Feature engineering', week: 1, task: 'From Titanic, build: family size, is_alone, title extracted from name (if available) or deck letter, and fare per person.' },
  { title: 'Mini EDA report', week: 1, task: 'Write a short EDA of the tips dataset (seaborn): 5 questions, the code that answers each, and a one-line answer per question.' },

  // Week 3 — Visualization & statistics
  { title: 'Distribution plots', week: 2, task: 'Plot histograms and box plots of three numeric columns from the penguins dataset. Save figures as PNG in the day folder.' },
  { title: 'Correlation heatmap', week: 2, task: 'Compute and plot a correlation matrix for penguins numeric features; note the two strongest correlations and whether they make sense.' },
  { title: 'Central limit theorem', week: 2, task: 'Sample means from a skewed (exponential) distribution with n = 2, 10, 50; plot how the distribution of the mean becomes normal.' },
  { title: 'Hypothesis test', week: 2, task: 'Use scipy.stats.ttest_ind to test whether flipper length differs between two penguin species. Explain the p-value in your own words.' },
  { title: 'Bootstrap confidence interval', week: 2, task: 'Implement a bootstrap 95% CI for the median of a sample (no library helpers), then compare with scipy.stats.bootstrap.' },
  { title: 'Linear regression by hand', week: 2, task: 'Fit y = wx + b with the closed-form least-squares solution in NumPy on synthetic data; plot the fitted line and report R².' },
  { title: 'Gradient descent', week: 2, task: 'Fit the same line with gradient descent; plot the loss curve and compare learned w, b against the closed form.' },

  // Week 4 — Classic ML with scikit-learn
  { title: 'First classifier', week: 3, task: 'Train LogisticRegression on the iris dataset with a train/test split; report accuracy and the confusion matrix.' },
  { title: 'k-Nearest Neighbors', week: 3, task: 'Train KNN on iris for k = 1..25; plot test accuracy vs k and explain the bias–variance trade-off you see.' },
  { title: 'Decision trees', week: 3, task: 'Train a DecisionTreeClassifier on the breast-cancer dataset; plot the tree (max_depth=3) and list the top 5 feature importances.' },
  { title: 'Random forest', week: 3, task: 'Compare a single tree vs RandomForestClassifier on breast-cancer using 5-fold cross-validation. Report mean ± std accuracy.' },
  { title: 'Pipelines', week: 3, task: 'Build a Pipeline with StandardScaler + SVC on breast-cancer; show why scaling matters by comparing with and without the scaler.' },
  { title: 'Regression models', week: 3, task: 'On the California housing dataset compare LinearRegression, Ridge and RandomForestRegressor by RMSE and MAE.' },
  { title: 'Titanic end-to-end', week: 3, task: 'Use your week-2 features to train a classifier predicting survival. Use a ColumnTransformer for numeric/categorical columns.' },

  // Week 5 — Evaluation & tuning
  { title: 'Precision, recall, F1', week: 4, task: 'On an imbalanced synthetic dataset (make_classification, weights=[0.9]), show why accuracy misleads; report precision, recall and F1.' },
  { title: 'ROC and PR curves', week: 4, task: 'Plot ROC and precision–recall curves for two models on breast-cancer; report ROC-AUC and average precision.' },
  { title: 'Threshold tuning', week: 4, task: 'Choose a decision threshold that reaches ≥95% recall on breast-cancer and report the precision you pay for it.' },
  { title: 'Cross-validation strategies', week: 4, task: 'Compare KFold, StratifiedKFold and a time-series split on suitable data; explain when each is appropriate.' },
  { title: 'Grid vs random search', week: 4, task: 'Tune a RandomForest with GridSearchCV and RandomizedSearchCV under the same budget; compare best score and runtime.' },
  { title: 'Learning curves', week: 4, task: 'Plot learning curves for a high-bias and a high-variance model; write how you would fix each.' },
  { title: 'Handling imbalance', week: 4, task: 'Compare class_weight="balanced" vs random oversampling on an imbalanced dataset using F1 and recall.' },

  // Week 6 — Unsupervised learning
  { title: 'k-Means from scratch', week: 5, task: 'Implement k-means in NumPy (init, assign, update, stop). Compare clusters with sklearn KMeans on make_blobs.' },
  { title: 'Choosing k', week: 5, task: 'Use the elbow method and silhouette score to choose k for a dataset; plot both and justify your choice.' },
  { title: 'PCA', week: 5, task: 'Apply PCA to the digits dataset; plot explained variance and a 2-D projection coloured by digit.' },
  { title: 'PCA from scratch', week: 5, task: 'Implement PCA via the covariance matrix eigen-decomposition; check the components match sklearn (up to sign).' },
  { title: 'DBSCAN', week: 5, task: 'Cluster make_moons with k-means and DBSCAN; plot both and explain why density-based clustering wins here.' },
  { title: 'Anomaly detection', week: 5, task: 'Use IsolationForest to flag outliers in a synthetic dataset with injected anomalies; report how many it caught.' },
  { title: 'Customer segmentation', week: 5, task: 'Segment a small RFM-style customer table (generate it) with k-means and describe each segment in one sentence.' },

  // Week 7 — Neural networks from scratch
  { title: 'A single neuron', week: 6, task: 'Implement a perceptron in NumPy and train it on a linearly separable 2-D dataset; plot the decision boundary.' },
  { title: 'Activation functions', week: 6, task: 'Implement sigmoid, tanh, ReLU and their derivatives; plot each and verify derivatives with finite differences.' },
  { title: 'Forward pass', week: 6, task: 'Write the forward pass of a 2-layer MLP (input → hidden ReLU → softmax) for a batch of inputs, fully vectorized.' },
  { title: 'Backpropagation', week: 6, task: 'Implement backprop for your 2-layer MLP with cross-entropy loss; verify gradients with a numerical gradient check.' },
  { title: 'Train the MLP', week: 6, task: 'Train your NumPy MLP on make_moons; plot the loss curve and decision boundary.' },
  { title: 'Optimizers', week: 6, task: 'Add momentum and Adam to your MLP; compare convergence speed against plain SGD on the same data.' },
  { title: 'Regularization', week: 6, task: 'Add L2 weight decay and dropout to your MLP; show the effect on train vs validation loss.' },

  // Week 8 — Deep learning with PyTorch
  { title: 'Tensors and autograd', week: 7, task: 'Recreate your linear regression in PyTorch using autograd; confirm gradients match your manual calculation.' },
  { title: 'nn.Module MLP', week: 7, task: 'Build an MLP with nn.Module, DataLoader and an optimizer; train it on make_moons and match your NumPy result.' },
  { title: 'MNIST classifier', week: 7, task: 'Train a small fully connected network on MNIST (torchvision); reach ≥97% test accuracy and plot misclassified digits.' },
  { title: 'Convolutional network', week: 7, task: 'Train a small CNN on MNIST or Fashion-MNIST; compare accuracy and parameter count against your MLP.' },
  { title: 'Training loop hygiene', week: 7, task: 'Add validation split, early stopping and best-checkpoint saving to your training loop.' },
  { title: 'Transfer learning', week: 7, task: 'Fine-tune a pretrained ResNet-18 on a small image subset (e.g. two CIFAR-10 classes); compare against training from scratch.' },
  { title: 'Embeddings', week: 7, task: 'Train a tiny text classifier with nn.EmbeddingBag on a small sentiment dataset; inspect nearest neighbours of learned word vectors.' },

  // Week 9 — Applied projects
  { title: 'Spam classifier', week: 8, task: 'Build a TF-IDF + logistic regression spam classifier; report precision/recall and list the 10 most spam-indicative words.' },
  { title: 'House price model', week: 8, task: 'Build a full regression pipeline on California housing with feature engineering and tuning; write a short model card.' },
  { title: 'Experiment tracking', week: 8, task: 'Log three experiments of one model with MLflow (params, metrics, artifacts) and compare them in the MLflow UI.' },
  { title: 'Model as an API', week: 8, task: 'Serve a trained scikit-learn model with FastAPI: one /predict endpoint with input validation, plus a test request.' },
];
