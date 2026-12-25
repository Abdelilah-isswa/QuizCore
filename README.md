# QuizCore API

NestJS, TypeScript et MongoDB.

## Installation
```bash
cp .env.example .env      # changer JWT_SECRET
docker compose up -d
npm install
npm run start:dev
npm test
```
Swagger : http://localhost:3000/docs

## Règles métier (hypothèses à vérifier avec le cahier des charges)
- Le rôle (`trainer` ou `learner`) est choisi à l'inscription.
- Un quiz publié n'est plus modifiable.
- Une seule tentative par apprenant et par quiz, sans date limite.
- Les QCM sont notés en tout ou rien.
- La note finale est visible après correction de toutes les réponses libres.

## Scénario de démonstration
1. Inscrire un formateur et un apprenant, puis se connecter.
2. `POST /classes`, puis `POST /classes/{id}/invitations`.
3. `GET /invitations`, puis `PATCH /invitations/{id}` avec `{"accept": true}`.
4. `POST /quizzes`, puis `POST /quizzes/{id}/publish`.
5. `POST /quizzes/{id}/attempts` (apprenant).
6. `PATCH /attempts/{id}/grade` (formateur), puis `GET /attempts/mine`.

## Diagramme de classes
```mermaid
classDiagram
  class User { name; email; password; role }
  class Classroom { name; description; trainerId; learnerIds }
  class Invitation { classId; learnerId; status }
  class Quiz { title; classId; status }
  class Question { type; text; points }
  class Option { text; isCorrect }
  class Attempt { quizId; learnerId; status; score; maxScore; percentage }
  class Answer { questionId; selected; text; points }
  User "1" --> "*" Classroom : gère
  Classroom "*" --> "*" User : inscrits
  Classroom "1" --> "*" Invitation
  User "1" --> "*" Invitation : reçoit
  Classroom "1" --> "*" Quiz
  Quiz "1" *-- "*" Question
  Question "1" *-- "*" Option
  Quiz "1" --> "*" Attempt
  User "1" --> "*" Attempt
  Attempt "1" *-- "*" Answer
```
