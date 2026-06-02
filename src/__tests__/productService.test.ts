import { ProductService } from '../services/productService';

const mockPrisma: any = {
  product: {
    create: jest.fn(),
    count: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
  },
};

describe('ProductService', () => {
  const service = new ProductService({ prisma: mockPrisma });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create a product successfully', async () => {
    mockPrisma.product.create.mockResolvedValue({
      id: 'prod-1',
      name: 'Test Product',
      price: 50,
      merchantId: 'merchant-1',
    });

    const result = await service.createProduct(
      {
        name: 'Test Product',
        price: 50,
        description: 'A test',
        image: 'https://example.com/image.png',
        category: 'test',
        stock: 10,
      },
      'merchant-1',
      'test-user-id'
    );

    expect(result.success).toBe(true);
    expect(result.data.id).toBe('prod-1');
    expect(mockPrisma.product.create).toHaveBeenCalledWith({
      data: {
        name: 'Test Product',
        description: 'A test',
        price: 50,
        image: 'https://example.com/image.png',
        category: 'test',
        stock: 10,
        merchantId: 'merchant-1',
      },
    });
  });

  it('should list products with pagination', async () => {
    mockPrisma.product.count.mockResolvedValue(2);
    mockPrisma.product.findMany.mockResolvedValue([
      { id: 'prod-1', name: 'Test Product 1', merchantId: 'merchant-1', createdAt: new Date(), updatedAt: new Date() },
      { id: 'prod-2', name: 'Test Product 2', merchantId: 'merchant-1', createdAt: new Date(), updatedAt: new Date() },
    ]);

    const result = await service.listProducts('merchant-1', {
      page: 1,
      limit: 10,
    });

    expect(result.success).toBe(true);
    expect(result.data.pagination.total).toBe(2);
    expect(result.data.products).toHaveLength(2);
    expect(mockPrisma.product.count).toHaveBeenCalledWith({ where: { merchantId: 'merchant-1' } });
  });
});
