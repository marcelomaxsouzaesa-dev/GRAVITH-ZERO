from flask import Flask, request, jsonify
import json
import os

app = Flask(__name__)

# Caminho para o arquivo de scores (Simulação de DB)
SCORES_FILE = 'scores.json'

def load_scores():
    if os.path.exists(SCORES_FILE):
        with open(SCORES_FILE, 'r') as f:
            return json.load(f)
    return []

def save_scores(scores):
    with open(SCORES_FILE, 'w') as f:
        json.dump(scores, f)

@app.route('/ranking', methods=['GET'])
def get_ranking():
    scores = load_scores()
    # Retorna o Top 10 ordenado
    scores.sort(key=lambda x: x['score'], reverse=True)
    return jsonify(scores[:10])

@app.route('/ranking', methods=['POST'])
def add_score():
    data = request.get_json()
    if not data or 'score' not in data:
        return jsonify({'error': 'Pontuação não fornecida'}), 400
    
    # Adicionando timestamp
    import datetime
    new_score = {
        'date': datetime.datetime.now().strftime("%d/%m/%Y"),
        'score': data['score']
    }
    
    scores = load_scores()
    scores.append(new_score)
    save_scores(scores)
    
    return jsonify({'message': 'Score salvo com sucesso!'}), 201

if __name__ == '__main__':
    print("Iniciando Servidor de Ranking Antigravity...")
    # Executa localmente
    app.run(port=5000)
