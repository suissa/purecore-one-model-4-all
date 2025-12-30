import { BaseEntity, UniversalModel, createUniversalModel } from './index';
import { MongooseAdapter } from './adapters/mongoose-adapter';

// 1. Definição da Entidade no Domínio (Não depende de banco)
interface User extends BaseEntity<User> {
  name: string;
  email: string;
}

// 2. Criação do Modelo Universal (Singleton/Proxy)
// O resto do sistema importa e usa este objeto.
export const UserModel = createUniversalModel<User>('User');

// --- //

// 3. Camada de Infraestrutura (Configuração na inicialização)
// É aqui que decidimos qual banco usar.
export async function configureModels() {
  console.log('Configurando modelos...');
  
  // Exemplo: Decidimos usar MongoDB com Mongoose para User
  // Mongoose Model Real (mockado aqui para exemplo)
  const MongooseUserModelRaw = {
    create: async (d: any) => ({ ...d, _id: 'mongo-id-123', __v: 0, toObject: () => ({ ...d, _id: 'mongo-id-123' }) }),
    findById: async (id: any) => null,
    findOne: async (f: any) => null,
    find: async (f: any) => [],
    findByIdAndUpdate: async () => null,
    findByIdAndDelete: async () => null
  };

  // Injetamos o adaptador
  UserModel.setAdapter(new MongooseAdapter(MongooseUserModelRaw));
  
  console.log('User model configurado com MongooseAdapter');
}

// 4. Camada de Serviço / Uso
// O código de negócio não sabe que é Mongoose.
export async function main() {
  await configureModels();

  const newUser = await UserModel.create({
    name: 'Fulano',
    email: 'fulano@example.com'
  });

  console.log('Usuário criado:', newUser);
  // Output esperado: { name: 'Fulano', email: 'fulano@example.com', id: 'mongo-id-123' }
}

// Executar se chamado diretamente
if (require.main === module) {
  main().catch(console.error);
}
