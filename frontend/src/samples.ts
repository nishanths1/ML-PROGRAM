import type { Snippet } from './types';

export const SAMPLE_SNIPPETS: Snippet[] = [
  {
    id: 'hello-world',
    name: 'Hello World',
    icon: '👋',
    code: `# Hello World - Basic Python
print("Hello, World!")
print("Welcome to Python Code Runner!")

for i in range(1, 6):
    print(f"  Count: {i}")
`,
  },
  {
    id: 'numpy-basics',
    name: 'NumPy Basics',
    icon: '🔢',
    code: `import numpy as np

# Create arrays
a = np.array([1, 2, 3, 4, 5])
b = np.linspace(0, 10, 6)

print("Array a:", a)
print("Array b:", b)
print("\\nStatistics:")
print(f"  Mean: {a.mean():.2f}")
print(f"  Std:  {a.std():.2f}")
print(f"  Sum:  {a.sum()}")

# Matrix operations
matrix = np.random.rand(3, 3)
print("\\nRandom 3x3 Matrix:")
print(np.round(matrix, 3))
print("\\nDeterminant:", round(np.linalg.det(matrix), 4))
`,
  },
  {
    id: 'pandas-analysis',
    name: 'Pandas Analysis',
    icon: '🐼',
    code: `import pandas as pd
import numpy as np

# Create a dataset
np.random.seed(42)
df = pd.DataFrame({
    'Name': ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve'],
    'Age': [25, 30, 35, 28, 32],
    'Score': np.random.randint(60, 100, 5),
    'City': ['NY', 'LA', 'Chicago', 'NY', 'LA']
})

print("Dataset:")
print(df.to_string())
print("\\nSummary Statistics:")
print(df.describe())
print("\\nGrouped by City:")
print(df.groupby('City')['Score'].mean())
`,
  },
  {
    id: 'matplotlib-plot',
    name: 'Matplotlib Charts',
    icon: '📊',
    code: `import matplotlib.pyplot as plt
import numpy as np

fig, axes = plt.subplots(1, 2, figsize=(12, 5))
fig.suptitle('Matplotlib Demo', fontsize=16, fontweight='bold')

# Sine & Cosine
x = np.linspace(0, 2 * np.pi, 200)
axes[0].plot(x, np.sin(x), label='sin(x)', color='#4f86f7', linewidth=2)
axes[0].plot(x, np.cos(x), label='cos(x)', color='#f74f4f', linewidth=2)
axes[0].set_title('Trigonometric Functions')
axes[0].legend()
axes[0].grid(True, alpha=0.3)

# Bar chart
categories = ['A', 'B', 'C', 'D', 'E']
values = np.random.randint(30, 100, 5)
colors = ['#4f86f7', '#f74f86', '#f7c74f', '#4ff796', '#a44ff7']
axes[1].bar(categories, values, color=colors, edgecolor='white')
axes[1].set_title('Bar Chart')
axes[1].set_ylabel('Value')

plt.tight_layout()
plt.show()
print("Chart rendered successfully!")
`,
  },
  {
    id: 'seaborn-viz',
    name: 'Seaborn Visualization',
    icon: '🎨',
    code: `import seaborn as sns
import matplotlib.pyplot as plt
import pandas as pd
import numpy as np

np.random.seed(42)
n = 150
df = pd.DataFrame({
    'x': np.random.randn(n),
    'y': np.random.randn(n),
    'category': np.random.choice(['Group A', 'Group B', 'Group C'], n),
    'size': np.random.randint(50, 200, n)
})

fig, axes = plt.subplots(1, 2, figsize=(12, 5))

sns.scatterplot(data=df, x='x', y='y', hue='category', size='size',
                sizes=(50, 200), alpha=0.7, ax=axes[0])
axes[0].set_title('Scatter Plot with Groups')

sns.boxplot(data=df, x='category', y='x', palette='Set2', ax=axes[1])
axes[1].set_title('Box Plot by Category')

plt.tight_layout()
plt.show()
print("Seaborn visualization complete!")
`,
  },
  {
    id: 'sklearn-ml',
    name: 'Scikit-learn ML',
    icon: '🤖',
    code: `from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score
import numpy as np

# Load dataset
iris = load_iris()
X, y = iris.data, iris.target

# Split data
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=42
)

# Train model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Evaluate
y_pred = model.predict(X_test)
print(f"Accuracy: {accuracy_score(y_test, y_pred):.2%}")
print("\\nClassification Report:")
print(classification_report(y_test, y_pred, target_names=iris.target_names))

# Feature importance
print("Feature Importances:")
for name, imp in zip(iris.feature_names, model.feature_importances_):
    bar = '█' * int(imp * 40)
    print(f"  {name:<25} {bar} {imp:.3f}")
`,
  },
];
