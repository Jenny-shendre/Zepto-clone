
import { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Container,
  Button,
  IconButton,
  Drawer,
  Grid,
  Divider,
  CircularProgress
} from '@mui/material';

import SearchIcon from '@mui/icons-material/Search';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import LocationOnIcon from '@mui/icons-material/LocationOn';

export default function ZeptoClone() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('zeptoCart')) || [];
    } catch {
      return [];
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productRes, categoryRes] = await Promise.all([
          fetch('https://fakestoreapi.com/products'),
          fetch('https://fakestoreapi.com/products/categories')
        ]);

        if (!productRes.ok || !categoryRes.ok) {
          throw new Error('Failed to fetch data');
        }

        const productData = await productRes.json();
        const categoryData = await categoryRes.json();

        setProducts(productData);
        setCategories(categoryData);
      } catch (error) {
        console.error('API Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    localStorage.setItem('zeptoCart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    setCart((prevCart) => {
      const existing = prevCart.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const increaseQuantity = (id) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQuantity = (id) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === 'all' ||
      product.category === selectedCategory;

    const matchesSearch = product.title
      .toLowerCase()
      .includes(searchText.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh' }}>

      <AppBar
        position="sticky"
        elevation={1}
        sx={{ bgcolor: '#fff', color: '#000' }}
      >
        <Toolbar sx={{ gap: 2, flexWrap: 'wrap' }}>
            <img src='public\primary-logo.svg'></img>
          <Box sx={{ display: 'flex', alignItems: 'center',}}>
            <LocationOnIcon sx={{ color: '#3c006b' }} />
            <Box>
              <Typography fontWeight="bold" fontSize={13}>
                Delivery Location
              </Typography>
              <Typography fontSize={12} color="text.secondary">
                Pune, Maharashtra
              </Typography>
            </Box>
          </Box>

          <TextField
            size="small"
            placeholder="Search products..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            sx={{ flexGrow: 1, minWidth: 150, maxWidth: 600 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              )
            }}
          />

          <IconButton
            onClick={() => setCartOpen(true)}
            sx={{ color: '#3c006b' }}
          >
            <ShoppingCartIcon fontSize="large"/>
            <Chip
              label={cartCount}
              size="small"
              color="secondary"
              sx={{ ml: 0.5 }}
            />
          </IconButton>
        </Toolbar>

        <Box sx={{ display: 'flex', overflowX: 'auto', px: 2, pb: 1 }}>
          <Button
            onClick={() => setSelectedCategory('all')}
            color="secondary"
          >
            All
          </Button>

          {categories.map((category) => (
            <Button
              key={category}
              onClick={() => setSelectedCategory(category)}
              sx={{
                color:
                  selectedCategory === category
                    ? '#3c006b'
                    : '#555',
                fontWeight:
                  selectedCategory === category ? 'bold' : 'normal',
                whiteSpace: 'nowrap'
              }}
            >
              {category}
            </Button>
          ))}
        </Box>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 3 }}>

        <Typography variant="h5" fontWeight="bold" mb={2}>
          Shop by Category
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 2 }}>
          <Card
            onClick={() => setSelectedCategory('all')}
            sx={{ minWidth: 130, cursor: 'pointer', p: 1 }}
          >
            <CardContent>
              <Typography fontWeight="bold">All Products</Typography>
            </CardContent>
          </Card>

          {categories.map((category) => {
            const categoryProduct = products.find(
              (p) => p.category === category
            );

            return (
              <Card
                key={category}
                onClick={() => setSelectedCategory(category)}
                sx={{
                  minWidth: 130,
                  cursor: 'pointer',
                  textAlign: 'center',
                  border:
                    selectedCategory === category
                      ? '2px solid #3c006b'
                      : '1px solid #eee'
                }}
              >
                {categoryProduct && (
                  <CardMedia
                    component="img"
                    image={categoryProduct.image}
                    sx={{ height: 90, objectFit: 'contain', p: 1 }}
                  />
                )}

                <CardContent sx={{ p: 1 }}>
                  <Typography fontSize={13} fontWeight="bold">
                    {category}
                  </Typography>
                </CardContent>
              </Card>
            );
          })}
        </Box>

        <Divider sx={{ my: 3 }} />

        <Typography variant="h5" fontWeight="bold" mb={2}>
          {selectedCategory === 'all'
            ? 'All Products'
            : selectedCategory}
        </Typography>

        {loading ? (
          <Box textAlign="center" py={5}>
            <CircularProgress />
          </Box>
        ) : filteredProducts.length === 0 ? (
          <Typography textAlign="center" py={5}>
            No products found.
          </Typography>
        ) : (
          <Grid container spacing={2}>
            {filteredProducts.map((product) => {
              const cartItem = cart.find(
                (item) => item.id === product.id
              );

              return (
                <Grid item xs={6} sm={4} md={3} lg={2.4} key={product.id}>
                  <Card sx={{ height: '100%', borderRadius: 3 }}>
                    <CardMedia
                      component="img"
                      image={product.image}
                      alt={product.title}
                      sx={{
                        height: 160,
                        objectFit: 'contain',
                        p: 2,
                        bgcolor: '#fff'
                      }}
                    />

                    <CardContent>
                      <Chip
                        label={product.category}
                        size="small"
                        sx={{ mb: 1 }}
                      />

                      <Typography
                        fontWeight="bold"
                        fontSize={14}
                        sx={{
                          height: 42,
                          overflow: 'hidden'
                        }}
                      >
                        {product.title}
                      </Typography>

                      <Typography
                        fontWeight="bold"
                        color="#3c006b"
                        mt={1}
                      >
                        ${product.price.toFixed(2)}
                      </Typography>

                      <Button
                        fullWidth
                        variant="outlined"
                        onClick={() => addToCart(product)}
                        sx={{
                          mt: 2,
                          color: '#3c006b',
                          borderColor: '#3c006b',
                          fontWeight: 'bold'
                        }}
                      >
                        {cartItem ? `ADD (${cartItem.quantity})` : 'ADD'}
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Container>

      <Drawer
        anchor="right"
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 400 }, p: 2 } }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h5" fontWeight="bold">
            My Cart ({cartCount})
          </Typography>

          <IconButton onClick={() => setCartOpen(false)}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Divider sx={{ my: 2 }} />

        {cart.length === 0 ? (
          <Box textAlign="center" py={8}>
            <ShoppingCartIcon sx={{ fontSize: 60, color: '#aaa' }} />
            <Typography variant="h6" mt={2}>
              Your cart is empty!
            </Typography>
            <Typography color="text.secondary">
              Add some products to get started.
            </Typography>
          </Box>
        ) : (
          <>
            <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
              {cart.map((item) => (
                <Box key={item.id} sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <CardMedia
                      component="img"
                      image={item.image}
                      sx={{
                        width: 75,
                        height: 75,
                        objectFit: 'contain'
                      }}
                    />

                    <Box sx={{ flexGrow: 1 }}>
                      <Typography fontWeight="bold" fontSize={14}>
                        {item.title}
                      </Typography>

                      <Typography color="#3c006b" fontWeight="bold">
                        ${item.price.toFixed(2)}
                      </Typography>

                      <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                        <IconButton
                          size="small"
                          onClick={() => decreaseQuantity(item.id)}
                        >
                          <RemoveIcon />
                        </IconButton>

                        <Typography>{item.quantity}</Typography>

                        <IconButton
                          size="small"
                          onClick={() => increaseQuantity(item.id)}
                        >
                          <AddIcon />
                        </IconButton>

                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => removeItem(item.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </Box>
                  </Box>

                  <Divider sx={{ mt: 2 }} />
                </Box>
              ))}
            </Box>

            <Box sx={{ mt: 'auto', pt: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography fontWeight="bold">
                  Subtotal
                </Typography>

                <Typography fontWeight="bold" color="#3c006b">
                  ${subtotal.toFixed(2)}
                </Typography>
              </Box>

              <Typography fontSize={12} color="text.secondary" mt={1}>
                Delivery charges and taxes are not included.
              </Typography>

              <Button
                fullWidth
                variant="contained"
                sx={{
                  mt: 2,
                  bgcolor: '#3c006b',
                  py: 1.5
                }}
              >
                Proceed to Checkout
              </Button>
            </Box>
          </>
        )}
      </Drawer>
    </Box>
  );
}
