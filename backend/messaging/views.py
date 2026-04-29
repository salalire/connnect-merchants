from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from .models import Conversation, Message
from .serializers import ConversationSerializer, MessageSerializer


class ConversationListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/messaging/conversations/  — list all conversations for the logged-in user
    POST /api/messaging/conversations/  — start or retrieve a conversation with another user
    """
    serializer_class = ConversationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Conversation.objects.filter(
            participants=self.request.user
        ).prefetch_related('participants', 'messages')

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def create(self, request, *args, **kwargs):
        other_user_id = request.data.get('other_user_id')

        if not other_user_id:
            return Response(
                {'error': 'other_user_id is required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if str(other_user_id) == str(request.user.id):
            return Response(
                {'error': 'You cannot start a conversation with yourself.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Check if conversation already exists between these two users
        existing = Conversation.objects.filter(
            participants=request.user
        ).filter(
            participants__id=other_user_id
        ).first()

        if existing:
            serializer = self.get_serializer(existing)
            return Response(serializer.data)

        # Create new conversation
        conversation = Conversation.objects.create()
        conversation.participants.add(request.user.id, other_user_id)
        serializer = self.get_serializer(conversation)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class ConversationDetailView(generics.RetrieveAPIView):
    """GET /api/messaging/conversations/<id>/"""
    serializer_class = ConversationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Conversation.objects.filter(
            participants=self.request.user
        ).prefetch_related('participants', 'messages')

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


class MessageListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/messaging/conversations/<id>/messages/  — get all messages, marks them as read
    POST /api/messaging/conversations/<id>/messages/  — send a message
    """
    serializer_class = MessageSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        conversation_id = self.kwargs.get('conversation_id')
        # Ensure user is a participant
        return Message.objects.filter(
            conversation_id=conversation_id,
            conversation__participants=self.request.user,
        ).select_related('sender')

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        # Mark all messages not sent by the current user as read
        queryset.exclude(sender=request.user).filter(is_read=False).update(is_read=True)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    def perform_create(self, serializer):
        conversation_id = self.kwargs.get('conversation_id')
        # Verify user is a participant before allowing send
        try:
            conversation = Conversation.objects.get(
                id=conversation_id,
                participants=self.request.user,
            )
        except Conversation.DoesNotExist:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You are not a participant in this conversation.")

        message = serializer.save(sender=self.request.user, conversation=conversation)
        # Touch conversation updated_at so it bubbles to top of list
        conversation.save(update_fields=['updated_at'])


class MarkMessagesReadView(APIView):
    """POST /api/messaging/conversations/<id>/read/ — mark all messages in a conversation as read."""
    permission_classes = [IsAuthenticated]

    def post(self, request, conversation_id):
        updated = Message.objects.filter(
            conversation_id=conversation_id,
            conversation__participants=request.user,
        ).exclude(sender=request.user).filter(is_read=False).update(is_read=True)

        return Response({'marked_read': updated})


class UnreadCountView(APIView):
    """GET /api/messaging/unread/ — total unread message count across all conversations."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        count = Message.objects.filter(
            conversation__participants=request.user,
            is_read=False,
        ).exclude(sender=request.user).count()
        return Response({'unread_count': count})
